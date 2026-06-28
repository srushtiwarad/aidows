// ── Static Data Routes ──
const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const Disease = require('../models/Disease');
const { COUNTRIES, VACCINE_DATA, OUTBREAK_CLUSTERS } = require('../data');

// GET /api/diseases
router.get('/diseases', requireAuth, async (req, res) => {
  const { q, cat } = req.query;
  const query = {};
  
  if (q) {
    const lq = q.toLowerCase();
    query.$or = [
      { n: { $regex: lq, $options: 'i' } },
      { icd: { $regex: lq, $options: 'i' } },
      { sym: { $regex: lq, $options: 'i' } }
    ];
  }
  
  if (cat) query.cat = cat;
  
  const diseases = await Disease.find(query);
  return res.json({ diseases, total: diseases.length });
});

// GET /api/diseases/:icd
router.get('/diseases/:icd', requireAuth, async (req, res) => {
  const lq = req.params.icd.toLowerCase();
  const disease = await Disease.findOne({
    $or: [
      { icd: { $regex: new RegExp(`^${lq}$`, 'i') } },
      { n: { $regex: new RegExp(`^${lq.replace(/-/g, ' ')}$`, 'i') } }
    ]
  });
  if (!disease) return res.status(404).json({ error: 'Disease not found' });
  return res.json(disease);
});

// GET /api/countries
router.get('/countries', requireAuth, (req, res) => {
  const { region } = req.query;
  let result = COUNTRIES;
  if (region) result = result.filter(c => c.reg.toLowerCase() === region.toLowerCase());
  return res.json({ countries: result, total: result.length });
});

// GET /api/vaccination
router.get('/vaccination', requireAuth, (req, res) => {
  const vaccines = VACCINE_DATA.map(v => ({
    name: v.vaccine,          // frontend uses v.name
    disease: v.disease,
    schedule: v.schedule,
    coverage: v.coverage,
    target: v.target,
    efficacy: v.efficacy,
    coldChain: v.coldChain,
    status: v.status,
    whoEndorsed: v.who,       // frontend uses v.whoEndorsed
    dosesAdministered: v.doses_given,  // frontend uses v.dosesAdministered
  }));
  return res.json({ vaccines, total: vaccines.length });
});

// GET /api/outbreaks
router.get('/outbreaks', requireAuth, (req, res) => {
  const { status } = req.query;
  let result = OUTBREAK_CLUSTERS;
  if (status) result = result.filter(o => o.status === status);
  return res.json({ outbreaks: result, total: result.length });
});

// GET /api/analytics
router.get('/analytics', requireAuth, (req, res) => {
  // Generate time-series data
  function rand(mn, mx) { return Math.floor(Math.random() * (mx - mn + 1)) + mn; }
  function genS(n, base, amp) {
    return Array.from({ length: n }, (_, i) =>
      Math.max(0, base + Math.round(Math.sin(i * 0.45) * amp + Math.random() * amp * 0.5))
    );
  }

  const TREND14 = genS(14, 140, 32);
  const TDAYS = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 13 + i);
    return `${d.getDate()}/${d.getMonth() + 1}`;
  });
  const MULTI30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 29 + i);
    return {
      date: `${d.getDate()}/${d.getMonth() + 1}`,
      Dengue: rand(28, 90),
      Malaria: rand(12, 58),
      COVID: rand(42, 115),
      Typhoid: rand(8, 42),
    };
  });
  const WEEKLY = [
    { day: 'Mon', cases: 48 }, { day: 'Tue', cases: 72 }, { day: 'Wed', cases: 61 },
    { day: 'Thu', cases: 95 }, { day: 'Fri', cases: 83 }, { day: 'Sat', cases: 41 }, { day: 'Sun', cases: 28 },
  ];
  const AGES = [
    { g: '0–12',  p: 14, c: '#3b82f6' }, { g: '13–25', p: 22, c: '#6040a8' },
    { g: '26–45', p: 35, c: '#ff4757' }, { g: '46–60', p: 18, c: '#ff7c2a' }, { g: '60+', p: 11, c: '#c98a00' },
  ];
  const PSID = Array.from({ length: 30 }, (_, i) => ({
    d: `D${i + 1}`,
    psi: parseFloat((0.04 + Math.sin(i * 0.3) * 0.055 + Math.random() * 0.025).toFixed(3)),
  }));
  const F1T = Array.from({ length: 30 }, (_, i) =>
    parseFloat((88 + Math.sin(i * 0.25) * 0.9 + i * 0.21 + Math.random() * 0.5).toFixed(2))
  );

  return res.json({ trend14: TREND14, tDays: TDAYS, multi30: MULTI30, weekly: WEEKLY, ages: AGES, psid: PSID, f1trend: F1T });
});

module.exports = router;
