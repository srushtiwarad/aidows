import { useState } from 'react'
import { Card, Badge } from '../components/UI'
import { ai } from '../utils/api'

const MEDICINES = {
  dengue: {
    warn:'No aspirin or NSAIDs — risk of haemorrhage. Platelet monitoring mandatory below 100,000/µL.',
    avoid:'Aspirin, Ibuprofen, Naproxen, any anticoagulants',
    lines:[
      { drug:'Paracetamol (Acetaminophen)', cls:'Analgesic / Antipyretic', da:'500–1000 mg every 6h (max 4g/day)', dp:'10–15 mg/kg every 6h', route:'Oral / IV', dur:'Until afebrile + 48h', ci:'Hepatic failure, allergy', gr:'A' },
      { drug:'IV Fluid Resuscitation', cls:'Crystalloid therapy', da:'NS or Ringer\'s Lactate 5–10 mL/kg/hr', dp:'10 mL/kg over 1h, reassess', route:'IV', dur:'As per haematocrit', ci:'Fluid overload, pulmonary oedema', gr:'A' },
      { drug:'Platelet Transfusion', cls:'Blood product', da:'1 unit per 10 kg if <10,000/µL', dp:'Same', route:'IV', dur:'As needed', ci:'Platelet refractoriness', gr:'B' },
    ]
  },
  malaria: {
    warn:'Check G6PD before primaquine in P. vivax. Monitor for artemisinin resistance in falciparum.',
    avoid:'Chloroquine monotherapy for P. falciparum (resistance), Halofantrine (cardiac risk)',
    lines:[
      { drug:'Artemether + Lumefantrine', cls:'Artemisinin combination (ACT)', da:'4 tabs at 0,8,24,36,48,60h', dp:'5–14 kg: 1 tab; 15–24 kg: 2 tabs', route:'Oral', dur:'3 days (6 doses)', ci:'First trimester pregnancy, severe malaria', gr:'A' },
      { drug:'Artesunate IV', cls:'Parenteral artemisinin', da:'2.4 mg/kg at 0,12,24h then daily', dp:'2.4 mg/kg same schedule', route:'IV', dur:'Until oral tolerated (min 24h)', ci:'Known allergy', gr:'A' },
      { drug:'Doxycycline', cls:'Tetracycline antibiotic (adjunct)', da:'100 mg twice daily', dp:'Not for children <8 yrs', route:'Oral', dur:'7 days', ci:'Pregnancy, children <8, allergy', gr:'A' },
    ]
  },
  tb: {
    warn:'DOTS mandatory. Monthly LFTs for hepatotoxicity. Rifampicin reduces efficacy of many drugs including OCPs.',
    avoid:'Monotherapy (resistance risk), fluoroquinolones as first-line without sensitivity testing',
    lines:[
      { drug:'Isoniazid (H)', cls:'Antitubercular (first-line)', da:'5 mg/kg/day (max 300 mg)', dp:'10 mg/kg/day (max 300 mg)', route:'Oral', dur:'6 months', ci:'Hepatic disease, peripheral neuropathy', gr:'A' },
      { drug:'Rifampicin (R)', cls:'Antitubercular (first-line)', da:'10 mg/kg/day (max 600 mg)', dp:'10 mg/kg/day (max 600 mg)', route:'Oral', dur:'6 months', ci:'Hepatic failure, porphyria', gr:'A' },
      { drug:'Pyrazinamide (Z)', cls:'Antitubercular (first-line)', da:'25 mg/kg/day (max 2g)', dp:'30–40 mg/kg/day', route:'Oral', dur:'2 months (intensive phase)', ci:'Severe hepatic disease, gout', gr:'A' },
      { drug:'Ethambutol (E)', cls:'Antitubercular (first-line)', da:'15 mg/kg/day', dp:'20 mg/kg/day', route:'Oral', dur:'2 months (intensive phase)', ci:'Optic neuritis, visual impairment', gr:'A' },
    ]
  },
  typhoid: {
    warn:'Check local resistance patterns before empirical therapy. Avoid fluoroquinolones in areas with high resistance.',
    avoid:'Chloramphenicol (resistance), Amoxicillin monotherapy (MDR strains)',
    lines:[
      { drug:'Azithromycin', cls:'Macrolide antibiotic', da:'1g day 1, then 500 mg days 2–7', dp:'20 mg/kg day 1, 10 mg/kg days 2–7', route:'Oral', dur:'7 days', ci:'QT prolongation, macrolide allergy', gr:'A' },
      { drug:'Ceftriaxone', cls:'3rd gen cephalosporin', da:'2–4 g/day IV or IM', dp:'75–100 mg/kg/day', route:'IV/IM', dur:'10–14 days', ci:'Cephalosporin allergy', gr:'A' },
      { drug:'Ciprofloxacin', cls:'Fluoroquinolone', da:'500 mg twice daily', dp:'15 mg/kg twice daily', route:'Oral', dur:'10–14 days', ci:'<18 yrs, pregnancy, fluoroquinolone resistance', gr:'B' },
    ]
  },
  covid: {
    warn:'Antivirals only for high-risk patients with early disease (<5 days of symptoms). Check drug interactions with Nirmatrelvir/ritonavir.',
    avoid:'Hydroxychloroquine (no proven benefit), Ivermectin (no proven benefit)',
    lines:[
      { drug:'Nirmatrelvir + Ritonavir (Paxlovid)', cls:'Protease inhibitor', da:'300/100 mg twice daily', dp:'Not approved <12 yrs', route:'Oral', dur:'5 days', ci:'Severe renal/hepatic impairment, multiple drug interactions', gr:'A' },
      { drug:'Remdesivir', cls:'RNA polymerase inhibitor', da:'200 mg day 1, then 100 mg days 2–5', dp:'Same (>40 kg)', route:'IV', dur:'5 days', ci:'eGFR <30, hepatic failure', gr:'A' },
      { drug:'Dexamethasone', cls:'Corticosteroid (severe/critical only)', da:'6 mg once daily', dp:'0.15 mg/kg/day (max 6 mg)', route:'Oral / IV', dur:'Up to 10 days', ci:'Mild disease (may be harmful)', gr:'A' },
    ]
  },
  cholera: {
    warn:'Primary treatment is ORAL rehydration. Antibiotics shorten course but ORS is life-saving. WHO ORS formula preferred.',
    avoid:'Metoclopramide (impairs oral rehydration), Loperamide (potentially harmful)',
    lines:[
      { drug:'Oral Rehydration Salts (ORS)', cls:'Rehydration therapy', da:'As much as tolerated until diarrhoea stops', dp:'Same — 75–100 mL/kg in 4h for dehydration', route:'Oral', dur:'Until rehydrated', ci:'Unconsciousness, ileus', gr:'A' },
      { drug:'Doxycycline', cls:'Tetracycline antibiotic', da:'300 mg single dose', dp:'2–4 mg/kg single dose (max 300 mg)', route:'Oral', dur:'Single dose', ci:'<8 yrs, pregnancy, allergy', gr:'A' },
      { drug:'Azithromycin', cls:'Macrolide (alternative)', da:'1 g single dose', dp:'20 mg/kg single dose', route:'Oral', dur:'Single dose', ci:'Macrolide allergy, QT prolongation', gr:'A' },
    ]
  },
  lepto: {
    warn:'Jarisch-Herxheimer reaction possible early in treatment. Monitor renal function (Weil\'s disease).',
    avoid:'NSAIDs (nephrotoxicity risk in Weil\'s disease)',
    lines:[
      { drug:'Doxycycline', cls:'Tetracycline antibiotic', da:'100 mg twice daily', dp:'2–4 mg/kg/day in 2 doses', route:'Oral', dur:'7 days', ci:'<8 yrs, pregnancy, allergy', gr:'A' },
      { drug:'Penicillin G', cls:'Beta-lactam (severe disease)', da:'1.5 MU every 6h IV', dp:'25,000–50,000 U/kg every 6h', route:'IV', dur:'7 days', ci:'Penicillin allergy', gr:'A' },
      { drug:'Ceftriaxone', cls:'3rd gen cephalosporin (severe)', da:'1 g/day IV', dp:'50–100 mg/kg/day', route:'IV', dur:'7 days', ci:'Cephalosporin allergy', gr:'A' },
    ]
  },
}

const INP = { width:'100%', background:'#f8fafc', border:'1px solid #d1dce8', borderRadius:7, color:'#1a2332', fontSize:12, padding:'8px 10px', outline:'none', fontFamily:'inherit' }
const LBL = { display:'block', fontSize:10, fontWeight:600, color:'#6b7f96', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:4, fontFamily:'monospace' }

export default function MedicinePage() {
  const [disease, setDisease] = useState('')
  const [age, setAge] = useState(30)
  const [allergies, setAllergies] = useState('')
  const [result, setResult] = useState(null)
  const [freeQuery, setFreeQuery] = useState('')
  const [freeResult, setFreeResult] = useState('')
  const [freeLoading, setFreeLoading] = useState(false)

  function getResult() {
    const p = MEDICINES[disease]
    if (!p) return
    const ped = parseInt(age) < 12
    const al = allergies.toLowerCase().split(',').map(s => s.trim()).filter(Boolean)
    setResult({ p, ped, al })
  }

  async function lookupFree() {
    if (!freeQuery.trim()) return
    setFreeLoading(true); setFreeResult('')
    try {
      const res = await ai.medicine(freeQuery)
      setFreeResult(res.info)
    } catch (e) { setFreeResult('Error: ' + e.message) }
    setFreeLoading(false)
  }

  return (
    <div style={{ animation:'fadeUp .3s ease' }}>
      {/* Free AI lookup */}
      <div style={{ marginBottom:14, padding:'12px 14px', background:'linear-gradient(135deg,rgba(0,128,170,.06),rgba(0,107,143,.04))', border:'1px solid rgba(0,128,170,.18)', borderRadius:10 }}>
        <div style={{ fontSize:10, fontWeight:700, color:'#0080aa', marginBottom:8, fontFamily:'monospace', textTransform:'uppercase', letterSpacing:'.5px' }}>🤖 Claude AI — Free Drug Lookup</div>
        <div style={{ display:'flex', gap:8 }}>
          <input value={freeQuery} onChange={e => setFreeQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && lookupFree()}
            placeholder="Type any drug name or class — e.g. Oseltamivir, Beta blockers, Metronidazole…"
            style={{ ...INP, flex:1 }}
          />
          <button onClick={lookupFree} disabled={freeLoading || !freeQuery.trim()}
            style={{ padding:'8px 16px', borderRadius:7, border:'none', background:'linear-gradient(135deg,#0080aa,#006b8f)', color:'#fff', fontWeight:600, fontSize:12, cursor:(freeLoading||!freeQuery.trim())?'not-allowed':'pointer', fontFamily:'inherit', opacity:(freeLoading||!freeQuery.trim())?.5:1, flexShrink:0 }}
          >{freeLoading ? '…' : 'Lookup'}</button>
        </div>
        {freeLoading && (
          <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:8, color:'#6b7f96', fontSize:11 }}>
            {[0,1,2].map(i => <span key={i} style={{ width:5, height:5, borderRadius:'50%', background:'#0080aa', display:'inline-block', animation:`pulse .9s ${i*.18}s infinite` }}/>)}
            Claude is looking up pharmacology…
          </div>
        )}
        {freeResult && (
          <div style={{ marginTop:10, fontSize:11, color:'#1a2332', lineHeight:1.75, background:'#fff', padding:'10px 12px', borderRadius:7, border:'1px solid #d1dce8', whiteSpace:'pre-wrap' }}>
            {freeResult}
          </div>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'320px 1fr', gap:12 }}>
        {/* Patient profile */}
        <Card title="Patient Profile">
          <div style={{ padding:14 }}>
            <div style={{ marginBottom:12 }}><label style={LBL}>Disease</label>
              <select value={disease} onChange={e => setDisease(e.target.value)} style={{ ...INP, cursor:'pointer' }}>
                <option value="">Select disease…</option>
                <option value="dengue">Dengue Fever</option>
                <option value="malaria">Malaria (P. falciparum)</option>
                <option value="tb">Pulmonary Tuberculosis</option>
                <option value="typhoid">Typhoid Fever</option>
                <option value="covid">COVID-19</option>
                <option value="cholera">Cholera</option>
                <option value="lepto">Leptospirosis</option>
              </select>
            </div>
            <div style={{ marginBottom:12 }}><label style={LBL}>Age (years)</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} min="0" max="120" style={INP}/>
            </div>
            <div style={{ marginBottom:14 }}><label style={LBL}>Known Allergies</label>
              <input value={allergies} onChange={e => setAllergies(e.target.value)} placeholder="e.g. Penicillin, Aspirin" style={INP}/>
            </div>
            <button onClick={getResult} disabled={!disease} style={{
              width:'100%', padding:'9px 0', borderRadius:7, border:'none',
              background:'linear-gradient(135deg,#00d4ff,#0099cc)', color:'#000',
              fontWeight:700, fontSize:13, cursor:!disease?'not-allowed':'pointer',
              opacity:!disease?.4:1, fontFamily:'inherit',
            }}>⊛ Get Recommendation</button>
          </div>
        </Card>

        {/* Results */}
        {!result ? (
          <div style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ textAlign:'center', color:'#6b7f96', padding:40 }}>
              <div style={{ fontSize:40, opacity:.28, marginBottom:10 }}>⊛</div>
              <div style={{ fontSize:12 }}>Select a disease to get WHO evidence-based recommendations</div>
            </div>
          </div>
        ) : (
          <div style={{ overflowY:'auto', maxHeight:'calc(100vh - 220px)', display:'flex', flexDirection:'column', gap:10 }}>
            <div style={{ background:'rgba(200,138,0,.07)', border:'1px solid rgba(200,138,0,.22)', borderRadius:8, padding:'9px 12px', fontSize:10, color:'#996600' }}>
              ⚠ <strong>Warning:</strong> {result.p.warn}
            </div>
            <div style={{ background:'rgba(220,40,55,.06)', border:'1px solid rgba(220,40,55,.18)', borderRadius:8, padding:'8px 12px', fontSize:10, color:'#cc2233' }}>
              🚫 <strong>Avoid:</strong> {result.p.avoid}
            </div>
            {result.p.lines.map(ln => {
              const ah = result.al.some(a => ln.drug.toLowerCase().includes(a) || a.includes(ln.drug.toLowerCase().split(' ')[0]))
              return (
                <div key={ln.drug} style={{ background:'#fff', border:`1px solid ${ah?'rgba(220,40,55,.4)':'#d1dce8'}`, borderRadius:9, padding:13 }}>
                  {ah && <div style={{ background:'rgba(220,40,55,.1)', borderRadius:5, padding:'5px 9px', fontSize:10, color:'#ff4757', marginBottom:8, fontWeight:600 }}>⚠ ALLERGY CONTRAINDICATION DETECTED</div>}
                  {result.ped && <div style={{ background:'rgba(16,112,221,.1)', borderRadius:5, padding:'4px 9px', fontSize:10, color:'#1a5ecc', marginBottom:8 }}>👶 Paediatric dosing applied</div>}
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, marginBottom:2 }}>{ln.drug}</div>
                      <div style={{ fontSize:10, color:'#6b7f96' }}>{ln.cls}</div>
                    </div>
                    <Badge color="green">Grade {ln.gr}</Badge>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                    {[['Dosage', result.ped ? ln.dp : ln.da], ['Route', ln.route], ['Duration', ln.dur], ['Contraindications', ln.ci]].map(([k, v]) => (
                      <div key={k} style={{ background:'#f1f5f9', borderRadius:6, padding:'7px 9px' }}>
                        <div style={{ fontSize:8, color:'#8899aa', textTransform:'uppercase', marginBottom:2, fontFamily:'monospace' }}>{k}</div>
                        <div style={{ fontSize:11, fontWeight:500 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
            <div style={{ fontSize:9, color:'#8899aa', fontStyle:'italic', padding:'4px 0' }}>WHO EML 23rd Ed · NLEM India 2022 · GRADE · For licensed prescribers only.</div>
          </div>
        )}
      </div>
    </div>
  )
}
