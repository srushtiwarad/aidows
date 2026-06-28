// ── AI & WHO Proxy Routes ──
const express = require('express');
const { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } = require('@google/generative-ai');
const router = express.Router();
const { requireAuth } = require('./auth');
const https = require('https');
const http = require('http');
const ChatSession = require('../models/ChatSession');

const AI_MODEL = 'gemini-flash-latest';
const AI_SYSTEM_HEALTH = `You are AIDEOWS AI, a clinical decision support assistant embedded in a disease outbreak early warning system. You are knowledgeable about infectious diseases, epidemiology, clinical medicine, WHO guidelines, and public health. Always be factual, concise, and clinically accurate. Respond in plain text. Use markdown bold (**text**) sparingly for key terms only. Never invent data. Always recommend consulting a licensed medical professional for diagnosis or treatment decisions.`;

// ── HTTP fetch helper (uses built-in https — no node-fetch needed) ──
function httpGet(url, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.get(url, { headers: { 'User-Agent': 'AIDEOWS/2.0', 'Accept': '*/*' } }, (res) => {
      // Follow redirects
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return httpGet(res.headers.location, timeoutMs).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve(data));
      res.on('error', reject);
    });
    req.setTimeout(timeoutMs, () => { req.destroy(); reject(new Error('timeout')); });
    req.on('error', reject);
  });
}

function getGeminiModel(systemInstruction) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set on server');
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: AI_MODEL,
    systemInstruction: systemInstruction,
    safetySettings: [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
    ]
  });
}

// ── Helper: call Gemini ──
async function callGemini(userPrompt, systemPrompt, maxTokens = 600) {
  try {
    const model = getGeminiModel(systemPrompt || AI_SYSTEM_HEALTH);
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { maxOutputTokens: maxTokens }
    });
    const text = result.response.text();
    if (!text) throw new Error('AI returned an empty response (possibly blocked by safety filters)');
    return text;
  } catch (e) {
    if (e.message?.includes('SAFETY')) {
      return "AI content was blocked due to safety filters. Please try rephrasing your clinical request.";
    }
    if (e.message?.includes('429') || e.message?.includes('Quota')) {
      return "The AI engine is currently at capacity or the daily limit has been reached. Please try again in a few minutes.";
    }
    throw e;
  }
}

// ── WHO RSS XML parser (no xml2js needed) ──
function parseWHORSS(xml) {
  const items = [];
  try {
    const itemRegex = /<item[^>]*>([\s\S]*?)<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(xml)) !== null) {
      const block = match[1];
      const get = (tag) => {
        const m = block.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i'))
          || block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
        return m ? m[1].trim() : '';
      };
      const title = get('title');
      const link = get('link') || get('guid');
      const desc = get('description').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 240);
      const pub = get('pubDate');
      if (!title || title.length < 5) continue;
      let dateStr = '';
      try {
        const d = new Date(pub);
        dateStr = isNaN(d.getTime()) ? pub.slice(0, 16) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      } catch { dateStr = pub; }
      items.push({ title, link, desc, date: dateStr, sev: classifySev(title, desc) });
    }
  } catch (e) { }
  return items;
}

function classifySev(title, desc) {
  const t = (title + ' ' + desc).toLowerCase();
  if (/death|fatal|killed|died|ebola|plague|nipah|marburg|emergency of international concern|pheic/.test(t)) return 'critical';
  if (/outbreak|alert|surge|epidemic|cluster|spread|infection|transmission|confirmed case|cases reported/.test(t)) return 'warning';
  if (/eradicat|contain|controlled|declin|progress|success|vaccination campaign|eliminated|end of/.test(t)) return 'positive';
  return 'info';
}

// ── Strategy 1: Direct WHO RSS via built-in https ──
async function tryDirectWHO() {
  const xml = await httpGet('https://www.who.int/rss-feeds/disease-outbreak-news.xml', 7000);
  if (!xml.includes('<item>') && !xml.includes('<item ')) throw new Error('No items in feed');
  const items = parseWHORSS(xml);
  if (!items.length) throw new Error('Parsed 0 items');
  return { items, src: 'who-direct' };
}

// ── Strategy 2: rss2json.com API ──
async function tryRss2Json() {
  const url = 'https://api.rss2json.com/v1/api.json?rss_url=' +
    encodeURIComponent('https://www.who.int/rss-feeds/disease-outbreak-news.xml') + '&count=20';
  const raw = await httpGet(url, 8000);
  const data = JSON.parse(raw);
  if (data.status !== 'ok' || !Array.isArray(data.items) || !data.items.length)
    throw new Error('rss2json: ' + (data.message || 'no items'));
  const items = data.items.map(item => ({
    title: (item.title || '').trim(),
    link: item.link || 'https://www.who.int/emergencies/disease-outbreak-news',
    desc: (item.description || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 240),
    date: item.pubDate ? new Date(item.pubDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
    sev: classifySev(item.title || '', item.description || ''),
  })).filter(i => i.title.length > 4);
  if (!items.length) throw new Error('0 items after filter');
  return { items, src: 'rss2json' };
}

// ── Strategy 3: allorigins.win proxy ──
async function tryAllOrigins() {
  const url = 'https://api.allorigins.win/get?url=' +
    encodeURIComponent('https://www.who.int/rss-feeds/disease-outbreak-news.xml');
  const raw = await httpGet(url, 8000);
  const json = JSON.parse(raw);
  const xml = json.contents || '';
  if (!xml.includes('<item')) throw new Error('No XML content');
  const items = parseWHORSS(xml);
  if (!items.length) throw new Error('0 items parsed');
  return { items, src: 'allorigins' };
}

// ── Strategy 4: corsproxy.io ──
async function tryCorsproxy() {
  const url = 'https://corsproxy.io/?' +
    encodeURIComponent('https://www.who.int/rss-feeds/disease-outbreak-news.xml');
  const xml = await httpGet(url, 7000);
  if (!xml.includes('<item')) throw new Error('No items');
  const items = parseWHORSS(xml);
  if (!items.length) throw new Error('0 items');
  return { items, src: 'corsproxy' };
}

// ── Strategy 5: Gemini AI generates current WHO data ──
async function tryGeminiWHO() {
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const prompt = `Today is ${today}. List the 12 most significant active or recent disease outbreaks currently being monitored by WHO globally. Include real, current outbreaks. For each return a JSON object with: title (string, include disease name and country), date (month+year string), sev (one of: critical, warning, positive, info), desc (1 sentence), link (use https://www.who.int/emergencies/disease-outbreak-news). Return ONLY a valid JSON array, no markdown, no preamble.`;
  const raw = await callGemini(prompt, 'You are a WHO disease surveillance expert. Return only valid JSON arrays with no markdown formatting or code blocks.', 1000);
  const cleaned = raw.replace(/```json|```/gi, '').trim();
  // Find the JSON array
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end === -1) throw new Error('No JSON array in response');
  const arr = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(arr) || !arr.length) throw new Error('Empty array');
  const items = arr.map(item => ({
    title: String(item.title || '').trim(),
    link: item.link || 'https://www.who.int/emergencies/disease-outbreak-news',
    desc: String(item.desc || item.description || '').trim().slice(0, 240),
    date: String(item.date || '').trim(),
    sev: ['critical', 'warning', 'positive', 'info'].includes(item.sev) ? item.sev : classifySev(item.title || '', item.desc || ''),
  })).filter(i => i.title.length > 4);
  if (!items.length) throw new Error('0 items after map');
  return { items, src: 'claude-ai' };
}

// ── WHO feed cache (in-memory, 15 min TTL) ──
let whoCache = null;
let whoCacheTime = 0;
const WHO_CACHE_TTL = 15 * 60 * 1000;

// ── GET /api/ai/who  (unified WHO endpoint with full fallback chain) ──
router.get('/who', requireAuth, async (req, res) => {
  const force = req.query.force === '1';

  // Return cache if fresh
  if (!force && whoCache && (Date.now() - whoCacheTime) < WHO_CACHE_TTL) {
    return res.json({ ...whoCache, cached: true });
  }

  const strategies = [
    { name: 'direct', fn: tryDirectWHO },
    { name: 'rss2json', fn: tryRss2Json },
    { name: 'allorigins', fn: tryAllOrigins },
    { name: 'corsproxy', fn: tryCorsproxy },
    { name: 'claude-ai', fn: tryGeminiWHO },
  ];

  const errors = [];
  for (const s of strategies) {
    try {
      const result = await s.fn();
      whoCache = result;
      whoCacheTime = Date.now();
      return res.json({ ...result, cached: false });
    } catch (e) {
      errors.push(`${s.name}: ${e.message}`);
    }
  }

  // All strategies failed — return static fallback
  const fallback = getStaticFallback();
  return res.json({ items: fallback, src: 'static-fallback', cached: false, errors });
});

// ── Legacy routes (keep for backward compat) ──
router.get('/who-rss', requireAuth, (req, res) => {
  res.redirect('/api/ai/who');
});
router.get('/who-feed', requireAuth, (req, res) => {
  res.redirect('/api/ai/who?force=1');
});

// ── POST /api/ai/chat ──
router.post('/chat', requireAuth, async (req, res) => {
  try {
    const { message, history = [], sessionId } = req.body;
    if (!message) return res.status(400).json({ error: 'message required' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'AI not configured. Set GEMINI_API_KEY on server.' });

    // ── Get or create session ──
    let session;
    if (sessionId) {
      session = await ChatSession.findById(sessionId);
    } else {
      session = new ChatSession({
        userId: req.user.id,
        userName: req.user.name,
        messages: history.map(m => ({ role: m.role, content: m.content })),
      });
    }

    let messagesForAI = session.messages.slice(-20).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    // CRITICAL: Gemini history MUST start with 'user' role
    while (messagesForAI.length > 0 && messagesForAI[0].role !== 'user') {
      messagesForAI.shift();
    }

    const model = getGeminiModel(AI_SYSTEM_HEALTH);
    const chat = model.startChat({
      history: messagesForAI,
      generationConfig: { maxOutputTokens: 800 }
    });
    
    const result = await chat.sendMessage(message);
    const text = result.response.text();

    // ── Save to database ──
    session.messages.push({ role: 'user', content: message });
    session.messages.push({ role: 'assistant', content: text });
    session.lastMessageAt = new Date();
    await session.save();

    res.json({ response: text, sessionId: session._id });
  } catch (e) {
    console.error('Chat error:', e);
    return res.status(500).json({ error: e.message || 'Parse error' });
  }
});

// ── POST /api/ai/brief ──
router.post('/brief', requireAuth, async (req, res) => {
  try {
    const { alerts } = req.body;
    if (!alerts) return res.status(400).json({ error: 'alerts required' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'AI not configured' });
    const topAlerts = (alerts || []).slice(0, 4).map(a => `${a.dis} in ${a.zone} (Risk ${a.sc}/100, ${a.cases} cases)`).join('; ');
    const prompt = `Write a comprehensive plain-English public health situation brief based on these active outbreak alerts: ${topAlerts}. First paragraph: current situation and top risks. Second paragraph: recommended actions and prevention strategies. Write for a public health official.`;
    const text = await callGemini(prompt, AI_SYSTEM_HEALTH, 600);
    return res.json({ brief: text });
  } catch (e) {
    console.error('Brief error:', e);
    return res.status(500).json({ error: e.message });
  }
});

// ── POST /api/ai/symptom ──
router.post('/symptom', requireAuth, async (req, res) => {
  try {
    const { symptoms, vitals, duration, severity } = req.body;
    if (!symptoms) return res.status(400).json({ error: 'symptoms required' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'AI not configured' });
    const prompt = `A patient presents with: ${symptoms}. Duration: ${duration || 'unknown'}. Severity: ${severity || 'moderate'}. Vitals: ${JSON.stringify(vitals || {})}. Provide a detailed differential diagnosis for Indian epidemiological context (top 3 likely diagnoses with probability %, red flag signs to watch, immediate clinical actions, and diagnostic tests to consider). Format as plain text with clear sections.`;
    const text = await callGemini(prompt, AI_SYSTEM_HEALTH, 1000);
    return res.json({ analysis: text });
  } catch (e) {
    console.error('Symptom error:', e);
    return res.status(500).json({ error: e.message });
  }
});

// ── POST /api/ai/medicine ──
router.post('/medicine', requireAuth, async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'query required' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'AI not configured' });
    const prompt = `Provide detailed clinical pharmacology information for: "${query}". Include: mechanism of action, standard dosing (adult and pediatric where applicable), key contraindications, important drug interactions, side effects, and monitoring parameters. Provide full information for clinical reference. Note if generic names differ from brand names commonly used in India.`;
    const text = await callGemini(prompt, AI_SYSTEM_HEALTH, 1200);
    return res.json({ info: text });
  } catch (e) {
    console.error('Medicine error:', e);
    return res.status(500).json({ error: e.message });
  }
});

// ── POST /api/ai/vaccination-insights ──
router.post('/vaccination-insights', requireAuth, async (req, res) => {
  try {
    const { vaccines } = req.body;
    if (!vaccines) return res.status(400).json({ error: 'vaccine data required' });
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: 'AI not configured' });
    
    // We only pass minimal data to cut down tokens
    const context = JSON.stringify((vaccines || []).map(v => ({ n: v.name, s: v.status, d: v.dateAdministered })));
    const prompt = `Analyze this patient's vaccination record (JSON): ${context}. Write a detailed strategic health report identifying any gaps in their immunization schedule (based on standard WHO/Indian guidelines). For any recommended vaccines (like Tdap, which protects against Tetanus, Diphtheria, and Pertussis), provide full details on what they are for and why they are needed. Recommend next steps for 'Pending' items and provide comprehensive preventative health advice. Use a supportive, informative tone and provide thorough explanations.`;
    const text = await callGemini(prompt, AI_SYSTEM_HEALTH, 1000);
    return res.json({ insights: text });
  } catch (e) {
    console.error('Vaccination insights error:', e);
    return res.status(500).json({ error: e.message });
  }
});

// ── Static fallback data ──
function getStaticFallback() {
  return [
    { title: 'Mpox (clade Ib) — DR Congo and affected countries', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON519', desc: 'WHO monitoring mpox clade Ib. 67,000+ cases and 1,200+ deaths reported since 2023. PHEIC declared August 2024.', date: 'Jan 2025', sev: 'critical' },
    { title: 'Cholera — Global situation update 2025', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON515', desc: 'Active outbreaks in 40+ countries. Highest burden: Sudan, Ethiopia, Nigeria, Yemen.', date: 'Jan 2025', sev: 'critical' },
    { title: 'Nipah virus — Kerala, India cluster under investigation', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON512', desc: '3 confirmed cases, 62 contacts under monitoring. CFR 40–75%. No approved vaccine available.', date: 'Jan 2025', sev: 'critical' },
    { title: 'Influenza A(H5N1) — Human cases, US dairy farm workers', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON517', desc: 'H5N1 infections in cattle herds and farm workers across multiple US states. Pandemic risk remains low.', date: 'Jan 2025', sev: 'warning' },
    { title: 'Dengue fever — Record 13M+ cases globally in 2024', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON509', desc: 'South Asia, Southeast Asia, and Latin America most affected. Climate change extending Aedes aegypti range.', date: 'Jan 2025', sev: 'warning' },
    { title: 'Malaria — Artemisinin resistance, additional African countries', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON511', desc: 'Resistant P. falciparum now confirmed in Rwanda, Uganda, Tanzania. WHO urges enhanced monitoring.', date: 'Jan 2025', sev: 'warning' },
    { title: 'Polio — Wild poliovirus type 1, Pakistan and Afghanistan', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON502', desc: 'WPV1 transmission ongoing. GPEI intensifying supplementary immunisation activities.', date: 'Jan 2025', sev: 'warning' },
    { title: 'Tuberculosis — WHO Global TB Report 2024: 8.2M new cases', link: 'https://www.who.int/news/item/29-10-2024-global-tuberculosis-report-2024', desc: 'Highest case count since WHO monitoring began. India, Indonesia, China account for 45% of global burden.', date: 'Oct 2024', sev: 'warning' },
    { title: 'Yellow Fever — Preventive vaccination campaigns, West Africa', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON498', desc: 'Mass vaccination campaigns completed in Cameroon and Nigeria targeting 10M+ people.', date: 'Jan 2025', sev: 'positive' },
    { title: 'Marburg virus — Successful containment, Rwanda 2024', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON513', desc: 'Rwanda contained 2024 Marburg outbreak (66 cases, 15 deaths). Rapid response credited.', date: 'Dec 2024', sev: 'positive' },
    { title: 'COVID-19 — XEC and KP.3.1.1 subvariant monitoring', link: 'https://www.who.int/emergencies/diseases/novel-coronavirus-2019', desc: 'WHO monitoring new Omicron subvariants. Severe disease burden reduced but vulnerable groups remain at risk.', date: 'Jan 2025', sev: 'info' },
    { title: 'Ebola — Enhanced preparedness, Central Africa', link: 'https://www.who.int/emergencies/disease-outbreak-news/item/2024-DON508', desc: 'No active EVD outbreak. WHO maintaining high vigilance in DRC and neighbouring countries.', date: 'Dec 2024', sev: 'info' },
  ];
}

module.exports = router;
