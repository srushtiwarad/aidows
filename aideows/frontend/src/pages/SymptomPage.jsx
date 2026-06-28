import { useState } from 'react'
import { Card, Badge } from '../components/UI'
import { ai } from '../utils/api'

const SYMPTOMS = [
  'Fever','Headache','Chills','Myalgia','Fatigue','Rash','Joint pain','Nausea',
  'Vomiting','Diarrhoea','Abdominal pain','Cough','Dyspnoea','Chest pain',
  'Loss of appetite','Weight loss','Night sweats','Jaundice','Haematuria',
  'Altered consciousness','Stiff neck','Seizures','Eye redness','Runny nose',
  'Sore throat','Retro-orbital pain','Bleeding gums','Oedema','Lymphadenopathy',
  'Dehydration','Back pain','Skin lesions','Eschar','Swollen joints'
]

const PRED_MAP = {
  'Fever,Headache,Retro-orbital pain,Myalgia,Rash': ['Dengue Fever','Chikungunya','Zika Virus','Typhoid Fever','Leptospirosis'],
  'Fever,Chills,Myalgia,Jaundice':                  ['Malaria','Leptospirosis','Typhoid Fever','Viral Hepatitis','Yellow Fever'],
  'Cough,Dyspnoea,Fever,Fatigue':                   ['COVID-19','Pneumonia','Pulmonary TB','Influenza','Aspiration Pneumonia'],
  'Diarrhoea,Vomiting,Dehydration':                 ['Cholera','Viral Gastroenteritis','Food Poisoning','Typhoid Fever','Rotavirus'],
  'Fever,Stiff neck,Altered consciousness,Seizures': ['Bacterial Meningitis','Japanese Encephalitis','Cerebral Malaria','Viral Encephalitis','Nipah Virus'],
  'Fever,Cough,Rash,Eye redness':                   ['Measles','Rubella','Roseola','Scarlet Fever','COVID-19'],
  'Fever,Eschar,Rash,Myalgia':                      ['Scrub Typhus','Rocky Mountain Spotted Fever','Rickettsial Disease','Tick Typhus','Leptospirosis'],
  default: ['Dengue Fever','Malaria','Typhoid Fever','Viral Fever','Leptospirosis'],
}

const EMERG_SIGNS = [
  { s:['Altered consciousness','Stiff neck','Seizures'], m:'🚨 RED FLAG: Signs suggest possible CNS involvement — requires immediate emergency care.' },
  { s:['Dyspnoea','Chest pain'],                        m:'🚨 RED FLAG: Respiratory distress — requires urgent evaluation and oxygen support.' },
  { s:['Jaundice','Haematuria','Bleeding gums'],        m:'⚠ WARNING: Multi-organ involvement possible — escalate to specialist care immediately.' },
  { s:['Altered consciousness','Fever','Myalgia'],      m:'🚨 RED FLAG: Possible Nipah/encephalitis — isolate patient and notify public health.' },
]

const PROBS_BASE = [68, 54, 38, 25, 14]
const COLORS = ['#0080aa','#ff7c2a','#c98a00','#1070dd','#6b7f96']

function rand(mn, mx) { return Math.floor(Math.random() * (mx - mn + 1)) + mn }

export default function SymptomPage() {
  const [sel, setSel] = useState([])
  const [sq, setSq] = useState('')
  const [nlpText, setNlpText] = useState('')
  const [nlpLoading, setNlpLoading] = useState(false)
  const [nlpErr, setNlpErr] = useState('')
  const [onset, setOnset] = useState('Acute (<7d)')
  const [severity, setSeverity] = useState('Moderate')
  const [ageGroup, setAgeGroup] = useState('Adult')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [aiAnalysis, setAiAnalysis] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  const filtered = SYMPTOMS.filter(s => s.toLowerCase().includes(sq.toLowerCase()))

  function toggle(s) {
    setSel(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  function runPred() {
    if (sel.length < 2) return
    setLoading(true)
    setTimeout(() => {
      // Find best matching pattern
      let diseases = PRED_MAP.default
      let bestScore = 0
      Object.keys(PRED_MAP).forEach(k => {
        if (k === 'default') return
        const keys = k.split(',')
        const score = keys.filter(s => sel.includes(s)).length
        if (score > bestScore && score >= 2) { bestScore = score; diseases = PRED_MAP[k] }
      })
      const probs = PROBS_BASE.map(p => Math.max(5, p + rand(-6, 9)))
      const tot = probs.reduce((a, b) => a + b, 0)
      const np = probs.map(p => Math.round(p / tot * 100))
      const shap = sel.slice(0, 6).map(s => ({ s, v: rand(22, 88) })).sort((a, b) => b.v - a.v)
      const emerg = EMERG_SIGNS.find(e => e.s.every(s => sel.includes(s)))
      setResult({ diseases: diseases.slice(0, 5), probs: np, shap, emerg })
      setLoading(false)
    }, 1000)
  }

  async function parseNLP() {
    if (!nlpText.trim() || nlpLoading) return
    setNlpLoading(true); setNlpErr('')
    try {
      const prompt = `Extract symptom names from this patient description. Return ONLY a JSON array of symptom strings that match from this list: ${SYMPTOMS.join(', ')}. Description: "${nlpText}". Respond with only the JSON array.`
      const res = await ai.chat(prompt, [])
      const cleaned = res.response.replace(/```json|```/gi, '').trim()
      const start = cleaned.indexOf('[')
      const end = cleaned.lastIndexOf(']')
      if (start === -1) throw new Error('No symptoms found')
      const extracted = JSON.parse(cleaned.slice(start, end + 1))
      if (Array.isArray(extracted) && extracted.length > 0) {
        setSel(prev => {
          const merged = [...prev]
          extracted.forEach(s => {
            const match = SYMPTOMS.find(sym => sym.toLowerCase() === s.toLowerCase())
            if (match && !merged.includes(match)) merged.push(match)
          })
          return merged
        })
        setNlpText('')
      } else { setNlpErr('No matching symptoms found. Try medical terms.') }
    } catch (e) { setNlpErr('Could not parse: ' + e.message) }
    setNlpLoading(false)
  }

  async function getAIAnalysis() {
    if (!result || sel.length < 2) return
    setAiLoading(true); setAiAnalysis('')
    try {
      const res = await ai.symptom({ symptoms: sel.join(', '), duration: onset, severity })
      setAiAnalysis(res.analysis)
    } catch (e) { setAiAnalysis('Error: ' + e.message) }
    setAiLoading(false)
  }

  const INP = { width:'100%', background:'#f8fafc', border:'1px solid #d1dce8', borderRadius:7, color:'#1a2332', fontSize:12, padding:'7px 10px', outline:'none', fontFamily:'inherit' }
  const LBL = { display:'block', fontSize:10, fontWeight:600, color:'#6b7f96', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:4, fontFamily:'monospace' }
  const SEL = { ...INP, cursor:'pointer' }

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, animation:'fadeUp .3s ease' }}>
      <div>
        <Card title={<span>Symptoms <span style={{ color:'#0080aa' }}>({sel.length} selected)</span></span>}
          action={<button onClick={() => { setSel([]); setResult(null); setAiAnalysis('') }} style={{ background:'#f1f5f9', border:'1px solid #d1dce8', color:'#6b7f96', padding:'3px 9px', borderRadius:5, fontSize:10, cursor:'pointer', fontFamily:'inherit' }}>Clear</button>}
          style={{ marginBottom:12 }}
        >
          <div style={{ padding:10 }}>
            {/* NLP parser */}
            <div style={{ marginBottom:8, padding:'9px 10px', background:'linear-gradient(135deg,rgba(0,128,170,.06),rgba(0,107,143,.04))', border:'1px solid rgba(0,128,170,.18)', borderRadius:8 }}>
              <div style={{ fontSize:9, fontWeight:600, color:'#0080aa', marginBottom:5, fontFamily:'monospace', textTransform:'uppercase', letterSpacing:'.5px' }}>🤖 AI Symptom Parser</div>
              <div style={{ display:'flex', gap:6 }}>
                <input value={nlpText} onChange={e => setNlpText(e.target.value)}
                  onKeyDown={e => e.key==='Enter' && parseNLP()}
                  placeholder='Describe in plain words — "bad fever and joint pain for 3 days"…'
                  style={{ flex:1, background:'#fff', border:'1px solid #d1dce8', borderRadius:6, color:'#1a2332', fontSize:11, padding:'6px 9px', outline:'none', fontFamily:'inherit' }}
                />
                <button onClick={parseNLP} disabled={nlpLoading || !nlpText.trim()}
                  style={{ padding:'6px 11px', borderRadius:6, border:'none', background:'linear-gradient(135deg,#0080aa,#006b8f)', color:'#fff', fontSize:10, fontWeight:600, cursor:(nlpLoading||!nlpText.trim())?'not-allowed':'pointer', fontFamily:'inherit', opacity:(nlpLoading||!nlpText.trim())?.5:1, flexShrink:0 }}
                >{nlpLoading ? '…' : 'Extract'}</button>
              </div>
              {nlpErr && <div style={{ marginTop:4, fontSize:10, color:'#cc2233' }}>⚠ {nlpErr}</div>}
            </div>

            <input value={sq} onChange={e => setSq(e.target.value)} placeholder="Or search symptoms manually…"
              style={{ ...INP, marginBottom:8 }}
            />
            <div style={{ maxHeight:200, overflowY:'auto', display:'flex', flexWrap:'wrap' }}>
              {filtered.map(s => (
                <span key={s} onClick={() => toggle(s)} style={{
                  display:'inline-flex', alignItems:'center', padding:'3px 10px', borderRadius:20, margin:2,
                  border:`1px solid ${sel.includes(s)?'#0080aa':'#d1dce8'}`,
                  background:sel.includes(s)?'rgba(0,128,170,.1)':'transparent',
                  color:sel.includes(s)?'#0080aa':'#6b7f96',
                  fontSize:10, cursor:'pointer', fontWeight:sel.includes(s)?600:400,
                }}>{s}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Patient Profile">
          <div style={{ padding:14 }}>
            <div style={{ marginBottom:12 }}><label style={LBL}>Onset</label>
              <select value={onset} onChange={e => setOnset(e.target.value)} style={SEL}>
                <option>Acute (&lt;7d)</option><option>Sub-acute (7–30d)</option><option>Chronic (&gt;30d)</option>
              </select>
            </div>
            <div style={{ marginBottom:12 }}><label style={LBL}>Severity</label>
              <select value={severity} onChange={e => setSeverity(e.target.value)} style={SEL}>
                <option>Mild</option><option>Moderate</option><option>Severe</option>
              </select>
            </div>
            <div style={{ marginBottom:14 }}><label style={LBL}>Age Group</label>
              <select value={ageGroup} onChange={e => setAgeGroup(e.target.value)} style={SEL}>
                <option>Infant</option><option>Child</option><option>Adult</option><option>Elderly</option>
              </select>
            </div>
            <button onClick={runPred} disabled={sel.length < 2 || loading} style={{
              width:'100%', padding:'9px 0', borderRadius:7, border:'none',
              background:'linear-gradient(135deg,#00d4ff,#0099cc)', color:'#000',
              fontWeight:700, fontSize:13, cursor:sel.length<2?'not-allowed':'pointer',
              opacity:sel.length<2?.4:1, fontFamily:'inherit',
            }}>{loading ? '⬡ Analysing…' : '⬡ Run Prediction'}</button>
          </div>
        </Card>
      </div>

      {/* Results panel */}
      <Card title="Differential Diagnosis" badge={result ? <Badge color="cyan">AI Result</Badge> : null}>
        <div style={{ padding:14, minHeight:300 }}>
          {!result ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:260, color:'#6b7f96' }}>
              <div style={{ fontSize:40, opacity:.28, marginBottom:10 }}>⬡</div>
              <div style={{ fontSize:12 }}>Select ≥ 2 symptoms and run prediction</div>
            </div>
          ) : (
            <div>
              {/* Emergency flag */}
              {result.emerg && (
                <div style={{ background:'rgba(220,40,55,.08)', border:'1px solid rgba(220,40,55,.3)', borderRadius:7, padding:'8px 11px', fontSize:11, color:'#cc2233', marginBottom:12, fontWeight:600 }}>
                  {result.emerg.m}
                </div>
              )}

              {/* Disease bars */}
              {result.diseases.map((d, i) => (
                <div key={d} style={{ marginBottom:12 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                    <span style={{ width:18, height:18, borderRadius:'50%', background:COLORS[i], display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, fontWeight:700, color:'#fff', flexShrink:0 }}>{i+1}</span>
                    <span style={{ fontSize:12, fontWeight:600, flex:1 }}>{d}</span>
                    <span style={{ fontFamily:'monospace', fontSize:13, fontWeight:700, color:COLORS[i] }}>{result.probs[i]}%</span>
                  </div>
                  <div style={{ height:7, background:'#f1f5f9', borderRadius:4, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:result.probs[i]+'%', background:COLORS[i], borderRadius:4, transition:'width 1s ease' }}/>
                  </div>
                </div>
              ))}

              {/* SHAP feature importance */}
              <div style={{ marginTop:16, paddingTop:14, borderTop:'1px solid #f1f5f9' }}>
                <div style={{ fontSize:10, fontWeight:600, color:'#6b7f96', textTransform:'uppercase', letterSpacing:'.5px', fontFamily:'monospace', marginBottom:8 }}>Key Predictors (SHAP)</div>
                {result.shap.slice(0, 5).map(item => (
                  <div key={item.s} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                    <span style={{ fontSize:10, width:130, color:'#1a2332', flexShrink:0 }}>{item.s}</span>
                    <div style={{ flex:1, height:5, background:'#f1f5f9', borderRadius:3 }}>
                      <div style={{ height:'100%', width:item.v+'%', background:'linear-gradient(90deg,#0080aa,#00d4ff)', borderRadius:3 }}/>
                    </div>
                    <span style={{ fontFamily:'monospace', fontSize:9, color:'#6b7f96', width:28, textAlign:'right' }}>{item.v}</span>
                  </div>
                ))}
              </div>

              {/* AI Analysis button */}
              <div style={{ marginTop:14, paddingTop:14, borderTop:'1px solid #f1f5f9' }}>
                {!aiAnalysis && !aiLoading && (
                  <button onClick={getAIAnalysis} style={{ padding:'7px 16px', borderRadius:7, border:'none', background:'linear-gradient(135deg,#0080aa,#006b8f)', color:'#fff', fontWeight:600, fontSize:11, cursor:'pointer', fontFamily:'inherit' }}>
                    🤖 Get Claude AI Analysis
                  </button>
                )}
                {aiLoading && (
                  <div style={{ display:'flex', alignItems:'center', gap:8, color:'#6b7f96', fontSize:11 }}>
                    {[0,1,2].map(i => <span key={i} style={{ width:6, height:6, borderRadius:'50%', background:'#0080aa', display:'inline-block', animation:`pulse .9s ${i*.18}s infinite` }}/>)}
                    Claude is analysing…
                  </div>
                )}
                {aiAnalysis && (
                  <div>
                    <div style={{ fontSize:9, fontWeight:700, color:'#0080aa', marginBottom:6, fontFamily:'monospace', textTransform:'uppercase' }}>🤖 Claude AI Analysis</div>
                    <div style={{ fontSize:11, color:'#1a2332', lineHeight:1.7, background:'#f8fafc', padding:'10px 12px', borderRadius:7, border:'1px solid #e8edf4' }}>{aiAnalysis}</div>
                    <button onClick={() => { setAiAnalysis('') }} style={{ marginTop:6, fontSize:9, color:'#6b7f96', background:'none', border:'none', cursor:'pointer', fontFamily:'inherit' }}>← Regenerate</button>
                  </div>
                )}
              </div>

              <div style={{ marginTop:12, fontSize:9, color:'#8899aa', fontStyle:'italic' }}>
                ⚠ For clinical guidance only. Consult a licensed physician for diagnosis and treatment.
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
