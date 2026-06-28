import { useState } from 'react'
import { Card, Badge } from '../components/UI'
import { cases as casesApi } from '../utils/api'

const ICD_MAP = [
  ['dengue', '1D2Z'], ['malaria', '1F40'], ['covid', 'RA01'], ['typhoid', '1A07'],
  ['cholera', '1A00'], ['tuberculosis', '1B10'], ['leptospirosis', '1C10'],
  ['nipah', '1D6B'], ['chikungunya', '1D0B'], ['measles', '1F03'],
  ['encephalitis', '1C81'], ['scrub typhus', '1C32'],
]

const INP = { width: '100%', background: '#f8fafc', border: '1px solid #d1dce8', borderRadius: 7, color: '#1a2332', fontSize: 12, padding: '8px 10px', outline: 'none', fontFamily: "'IBM Plex Sans',sans-serif" }
const LBL = { display: 'block', fontSize: 10, fontWeight: 600, color: '#6b7f96', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 4, fontFamily: 'monospace' }

export default function DoctorPage({ onToast, onAddAlert }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ age: '', gender: 'Male', district: '', state: '', onset: '', complaint: '', temp: '', spo2: '', bp: '', pulse: '', sev: 'moderate', disease: '', icd: '', casetype: 'Suspected', findings: '', treatment: '', followup: '' })
  const [icdSugg, setIcdSugg] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [lastResult, setLastResult] = useState(null)

  function set_(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function icdLookup(q) {
    if (!q || q.length < 2) { setIcdSugg([]); return }
    const lq = q.toLowerCase()
    setIcdSugg(ICD_MAP.filter(([d]) => d.includes(lq)).slice(0, 5))
  }

  async function submit() {
    if (!form.district || !form.disease || !form.onset) {
      onToast('⚠ District, disease, and onset date required')
      return
    }
    setSubmitting(true)
    try {
      const res = await casesApi.submit(form)
      setLastResult(res)
      if (res.alert) {
        onAddAlert && onAddAlert(res.alert)
        onToast(`⚠ Threshold alert fired! ${res.alert.dis} in ${res.alert.zone} — Score ${res.alert.sc}/100`)
      } else {
        onToast(`✓ Case ${res.case.id} submitted · Score ${res.thresholdScore}/100`)
      }
      setForm({ age: '', gender: 'Male', district: '', state: '', onset: '', complaint: '', temp: '', spo2: '', bp: '', pulse: '', sev: 'moderate', disease: '', icd: '', casetype: 'Suspected', findings: '', treatment: '', followup: '' })
      setStep(0)
    } catch (e) {
      onToast('⚠ ' + e.message)
    }
    setSubmitting(false)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 290px', gap: 14, animation: 'fadeUp .3s ease' }}>
      <div>
        <Card title="New Case Report" badge={<Badge color="cyan">Step {step + 1}/4</Badge>}>
          <div style={{ padding: 16 }}>
            {/* Step tabs */}
            <div style={{ display: 'flex', gap: 2, marginBottom: 14, background: '#f1f5f9', padding: 3, borderRadius: 9 }}>
              {['① Demographics', '② Symptoms', '③ Diagnosis', '④ Treatment'].map((t, i) => (
                <button key={i} onClick={() => setStep(i)} style={{ flex: 1, padding: 7, border: 'none', background: step === i ? '#fff' : 'transparent', color: step === i ? '#1a2332' : '#6b7f96', fontSize: 10, fontWeight: 600, borderRadius: 7, cursor: 'pointer', boxShadow: step === i ? '0 1px 5px rgba(100,120,140,.2)' : 'none', fontFamily: 'inherit' }}>
                  {t}
                </button>
              ))}
            </div>

            {/* Step 0 */}
            {step === 0 && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                  <div><label style={LBL}>Age</label><input type="number" value={form.age} onChange={e => set_('age', e.target.value)} placeholder="Years" style={INP} /></div>
                  <div><label style={LBL}>Gender</label><select value={form.gender} onChange={e => set_('gender', e.target.value)} style={{ ...INP, cursor: 'pointer' }}><option>Male</option><option>Female</option><option>Other</option></select></div>
                  <div><label style={LBL}>District ✱</label><input value={form.district} onChange={e => set_('district', e.target.value)} placeholder="e.g. Mumbai" style={INP} /></div>
                  <div><label style={LBL}>State</label><input value={form.state} onChange={e => set_('state', e.target.value)} placeholder="e.g. Maharashtra" style={INP} /></div>
                </div>
                <div><label style={LBL}>Onset Date ✱</label><input type="date" value={form.onset} onChange={e => set_('onset', e.target.value)} style={INP} /></div>
              </div>
            )}

            {/* Step 1 */}
            {step === 1 && (
              <div>
                <div style={{ marginBottom: 12 }}><label style={LBL}>Chief Complaint</label><textarea value={form.complaint} onChange={e => set_('complaint', e.target.value)} placeholder="Patient's presenting complaint…" style={{ ...INP, minHeight: 72, resize: 'vertical' }} /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
                  {[['Temp °C','temp','38.5'],['SpO2 %','spo2','97'],['BP mmHg','bp','120/80'],['Pulse','pulse','78']].map(([lbl, k, ph]) => (
                    <div key={k}><label style={LBL}>{lbl}</label><input value={form[k]} onChange={e => set_(k, e.target.value)} placeholder={ph} style={INP} /></div>
                  ))}
                </div>
                <div><label style={LBL}>Severity</label>
                  <div style={{ display: 'flex', gap: 16, marginTop: 5 }}>
                    {[['mild','#178a47'],['moderate','#c98a00'],['severe','#ff7c2a'],['critical','#ff4757']].map(([sv, col]) => (
                      <label key={sv} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, cursor: 'pointer' }}>
                        <input type="radio" name="sev" value={sv} checked={form.sev === sv} onChange={() => set_('sev', sv)} style={{ accentColor: col }} />
                        <span style={{ color: sv === 'mild' ? '#1a2332' : col }}>{sv.charAt(0).toUpperCase() + sv.slice(1)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div>
                <div style={{ marginBottom: 12, position: 'relative' }}>
                  <label style={LBL}>Disease Name ✱</label>
                  <input value={form.disease} onChange={e => { set_('disease', e.target.value); icdLookup(e.target.value) }} placeholder="Start typing…" style={INP} />
                  {icdSugg.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #c0ccd8', borderRadius: 8, marginTop: 4, zIndex: 100, overflow: 'hidden' }}>
                      {icdSugg.map(([d, code]) => (
                        <div key={code} onClick={() => { set_('disease', d.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')); set_('icd', code); setIcdSugg([]) }}
                          style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 11, borderBottom: '1px solid #d1dce8' }}
                          onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'}
                          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <strong>{d.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</strong>
                          <span style={{ fontFamily: 'monospace', color: '#6b7f96', marginLeft: 8, fontSize: 10 }}>{code}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ marginBottom: 12 }}><label style={LBL}>ICD-11 Code (auto-filled)</label><input value={form.icd} readOnly placeholder="Auto-populated" style={{ ...INP, background: '#f5f7fa', fontFamily: 'monospace' }} /></div>
                <div style={{ marginBottom: 12 }}><label style={LBL}>Case Type</label><select value={form.casetype} onChange={e => set_('casetype', e.target.value)} style={{ ...INP, cursor: 'pointer' }}><option>Suspected</option><option>Probable</option><option>Confirmed</option></select></div>
                <div><label style={LBL}>Examination Findings</label><textarea value={form.findings} onChange={e => set_('findings', e.target.value)} placeholder="Physical examination findings…" style={{ ...INP, minHeight: 72, resize: 'vertical' }} /></div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div>
                <div style={{ marginBottom: 12 }}><label style={LBL}>Treatment Administered</label><textarea value={form.treatment} onChange={e => set_('treatment', e.target.value)} placeholder="Medicines, dosage, duration…" style={{ ...INP, minHeight: 80, resize: 'vertical' }} /></div>
                <div style={{ marginBottom: 12 }}><label style={LBL}>Discharge / Follow-up</label><textarea value={form.followup} onChange={e => set_('followup', e.target.value)} placeholder="Follow-up instructions, referrals…" style={{ ...INP, minHeight: 72, resize: 'vertical' }} /></div>
                <div style={{ background: 'rgba(200,138,0,.06)', border: '1px solid rgba(200,138,0,.2)', borderRadius: 7, padding: '9px 11px', fontSize: 10, color: '#6b7f96', marginBottom: 12 }}>
                  ⚠ Data encrypted AES-256 · HIPAA + India DPDP Act 2023.
                </div>
              </div>
            )}

            {/* Nav buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
              <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} style={{ padding: '8px 16px', borderRadius: 7, border: '1px solid #d1dce8', background: '#f1f5f9', color: '#6b7f96', fontSize: 12, fontWeight: 600, cursor: step === 0 ? 'not-allowed' : 'pointer', opacity: step === 0 ? .4 : 1, fontFamily: 'inherit' }}>← Prev</button>
              <button onClick={step === 3 ? submit : () => setStep(s => s + 1)} disabled={submitting} style={{ padding: '8px 18px', borderRadius: 7, border: 'none', background: step === 3 ? 'linear-gradient(135deg,#16a34a,#22c55e)' : 'linear-gradient(135deg,#00d4ff,#0099cc)', color: step === 3 ? '#fff' : '#000', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {submitting ? '⏳ Submitting…' : step === 3 ? '✓ Submit Case' : 'Next →'}
              </button>
            </div>
          </div>
        </Card>

        {lastResult && (
          <div style={{ marginTop: 12, padding: 14, background: 'rgba(23,138,71,.06)', border: '1px solid rgba(23,138,71,.2)', borderRadius: 10, fontSize: 11 }}>
            <div style={{ fontWeight: 600, color: '#178a47', marginBottom: 4 }}>✓ Case {lastResult.case?.id} submitted</div>
            <div style={{ color: '#6b7f96' }}>Threshold score: <strong>{lastResult.thresholdScore}/100</strong> · Level: <strong>{lastResult.level}</strong> · Cluster size: {lastResult.clusterSize}</div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ background: 'linear-gradient(135deg,rgba(0,128,170,.07),rgba(0,107,143,.04))', border: '1px solid rgba(0,128,170,.2)', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 12, fontWeight: 700, marginBottom: 8 }}>⚡ Threshold Engine</div>
          <div style={{ fontSize: 10, color: '#6b7f96', marginBottom: 8, lineHeight: 1.6 }}>Risk score from FR-04 formula:</div>
          <div style={{ background: '#fff', borderRadius: 8, padding: '9px 11px', fontFamily: 'monospace', fontSize: 10, color: '#0080aa', border: '1px solid rgba(0,128,170,.18)', lineHeight: 1.9 }}>
            score =<br />
            <span style={{ paddingLeft: 8 }}>cases × <strong>0.4</strong></span><br />
            <span style={{ paddingLeft: 8 }}>+ severity × <strong>0.3</strong></span><br />
            <span style={{ paddingLeft: 8 }}>+ social × <strong>0.2</strong></span><br />
            <span style={{ paddingLeft: 8 }}>+ baseline × <strong>0.1</strong></span>
          </div>
        </div>
        <div style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, padding: 14 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 12, fontWeight: 700, marginBottom: 9 }}>Alert Thresholds</div>
          {[['🔴 Critical','≥ 85','rgba(220,40,55,.09)','#cc2233'],['🟠 High','≥ 65','rgba(220,94,16,.08)','#c04800'],['🟡 Warning','≥ 40','rgba(200,138,0,.09)','#996600'],['✅ Safe','< 40','rgba(23,138,71,.07)','#156838']].map(([lbl, val, bg, col]) => (
            <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 9px', borderRadius: 6, background: bg, marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: col }}>{lbl}</span>
              <span style={{ fontFamily: 'monospace', fontSize: 10, color: col }}>{val}</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'rgba(23,138,71,.05)', border: '1px solid rgba(23,138,71,.18)', borderRadius: 10, padding: 14 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#178a47', marginBottom: 6 }}>💡 Demo: Trigger an alert</div>
          <div style={{ fontSize: 10, color: '#6b7f96', lineHeight: 1.65 }}>
            Submit <strong>2+ cases</strong> of the same disease from the same district to fire a threshold alert.<br /><br />
            Try: <strong>Dengue Fever</strong>, district <strong>Mumbai</strong>, severity <strong>Severe</strong>. Submit twice → orange alert fires automatically.
          </div>
        </div>
      </div>
    </div>
  )
}
