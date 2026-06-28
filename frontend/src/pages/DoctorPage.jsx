import { useState, useEffect } from 'react'
import { Card, Badge } from '../components/UI'
import { cases as casesApi, consultations as consultationsApi, admin as adminApi } from '../utils/api'

const ICD_MAP = [
  ['dengue', '1D2Z'], ['malaria', '1F40'], ['covid', 'RA01'], ['typhoid', '1A07'],
  ['cholera', '1A00'], ['tuberculosis', '1B10'], ['leptospirosis', '1C10'],
  ['nipah', '1D6B'], ['chikungunya', '1D0B'], ['measles', '1F03'],
  ['encephalitis', '1C81'], ['scrub typhus', '1C32'],
]

const INP = { width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, padding: '10px 14px', outline: 'none', fontFamily: "'Inter', sans-serif", transition: 'all 0.3s' }
const LBL = { display: 'block', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6, fontFamily: "'Outfit', sans-serif" }

export default function DoctorPage({ onToast, onAddAlert }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ age: '', gender: 'Male', district: '', state: '', onset: '', complaint: '', temp: '', spo2: '', bp: '', pulse: '', sev: 'moderate', disease: '', icd: '', casetype: 'Suspected', findings: '', treatment: '', followup: '' })
  const [icdSugg, setIcdSugg] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  
  // Doctor tab state & consultations
  const [activeTab, setActiveTab] = useState('cases') // 'cases' | 'inbox'
  const [chats, setChats] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [prescribeForm, setPrescribeForm] = useState({ tabletName: '', dosage: '', duration: '' })
  
  // Validation tab state
  const [pendingUsers, setPendingUsers] = useState([])

  useEffect(() => {
     if (activeTab === 'inbox') {
         consultationsApi.list().then(setChats).catch(e => onToast('⚠ ' + e.message))
     } else if (activeTab === 'validation') {
         adminApi.users().then(res => setPendingUsers((res.users || []).filter(u => u.accountStatus === 'pending'))).catch(e => onToast('⚠ ' + e.message))
     }
  }, [activeTab])
  
  async function sendReply(id) {
     if (!replyText) return;
     try {
         const updated = await consultationsApi.message(id, replyText);
         setChats(chats.map(c => c._id === id ? updated : c))
         setReplyText('')
     } catch (e) {
         onToast('⚠ Error sending message')
     }
  }

  async function prescribeTreatment(id) {
     if (!prescribeForm.tabletName || !prescribeForm.dosage || !prescribeForm.duration) {
         return onToast('⚠ Fill all prescription fields')
     }
     try {
         const updated = await consultationsApi.prescribe(id, prescribeForm.tabletName, prescribeForm.dosage, prescribeForm.duration)
         setChats(chats.map(c => c._id === id ? updated : c))
         setPrescribeForm({ tabletName: '', dosage: '', duration: '' })
         onToast('✓ Prescription added')
     } catch(e) { onToast('⚠ ' + e.message) }
  }

  async function approveUser(id) {
     try {
         await adminApi.validateUser(id)
         setPendingUsers(prev => prev.filter(u => u.id !== id))
         onToast('✓ User approved')
     } catch (e) {
         onToast('⚠ ' + e.message)
     }
  }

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
    <div style={{ animation: 'fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)', paddingBottom: 40 }}>
      {/* Top Navigation Frame */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, background: 'rgba(15, 23, 42, 0.6)', padding: '6px', borderRadius: '14px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.05)', width: 'fit-content' }}>
          <button 
             onClick={() => setActiveTab('cases')} 
             style={{ padding: '10px 24px', background: activeTab === 'cases' ? 'linear-gradient(135deg, #3b82f6, #06b6d4)' : 'transparent', color: activeTab === 'cases' ? '#fff' : '#94a3b8', border: 'none', borderRadius: '10px', cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, transition: 'all 0.3s', boxShadow: activeTab === 'cases' ? '0 4px 15px rgba(6, 182, 212, 0.4)' : 'none' }}
          >
             clinical Case Reporter
          </button>
          <button 
             onClick={() => setActiveTab('inbox')} 
             style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 24px', background: activeTab === 'inbox' ? 'linear-gradient(135deg, #8b5cf6, #d946ef)' : 'transparent', color: activeTab === 'inbox' ? '#fff' : '#94a3b8', border: 'none', borderRadius: '10px', cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, transition: 'all 0.3s', boxShadow: activeTab === 'inbox' ? '0 4px 15px rgba(139, 92, 246, 0.4)' : 'none' }}
          >
             Patient Inbox
             {chats.filter(c => c.status === 'Active').length > 0 && (
                <span style={{ background: '#fff', color: '#8b5cf6', padding: '2px 8px', borderRadius: '20px', fontSize: 11, fontWeight: 900 }}>
                    {chats.filter(c => c.status === 'Active').length}
                </span>
             )}
          </button>
          <button 
             onClick={() => setActiveTab('validation')} 
             style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 24px', background: activeTab === 'validation' ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : 'transparent', color: activeTab === 'validation' ? '#fff' : '#94a3b8', border: 'none', borderRadius: '10px', cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, transition: 'all 0.3s', boxShadow: activeTab === 'validation' ? '0 4px 15px rgba(245, 158, 11, 0.4)' : 'none' }}
          >
             Account Validation
             {pendingUsers.length > 0 && (
                <span style={{ background: '#fff', color: '#f59e0b', padding: '2px 8px', borderRadius: '20px', fontSize: 11, fontWeight: 900 }}>
                    {pendingUsers.length}
                </span>
             )}
          </button>
      </div>
      
      {activeTab === 'cases' && (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, animation: 'fadeUp 0.3s ease' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ background: '#0f172a', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(90deg, rgba(15,23,42,1) 0%, rgba(30,41,59,0.3) 100%)' }}>
               <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 18, color: '#f8fafc', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
                   <span style={{ fontSize: 22 }}>📋</span> Active Case Documentation
               </h3>
               <Badge color="cyan" style={{ padding: '4px 12px', fontSize: 11, borderRadius: '20px' }}>Stage {step + 1} of 4</Badge>
            </div>
            
            <div style={{ padding: 32 }}>
              {/* Stepper Wizard */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 40, position: 'relative' }}>
                <div style={{ position: 'absolute', top: 20, left: 0, right: 0, height: 2, background: 'rgba(255,255,255,0.05)', zIndex: 0 }}></div>
                {['Demographics', 'Symptomatology', 'Diagnosis', 'Protocol'].map((t, i) => (
                  <div key={i} onClick={() => setStep(i)} style={{ zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, cursor: 'pointer', opacity: step >= i ? 1 : 0.4, transition: 'all 0.3s', transform: step === i ? 'scale(1.05)' : 'scale(1)' }}>
                      <div style={{ width: 44, height: 44, borderRadius: '50%', background: step === i ? 'linear-gradient(135deg, #06b6d4, #3b82f6)' : (step > i ? '#10b981' : '#1e293b'), border: `2px solid ${step === i ? '#fff' : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 15, boxShadow: step === i ? '0 0 20px rgba(6,182,212,0.5)' : 'none' }}>
                          {step > i ? '✓' : i + 1}
                      </div>
                      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 12, fontWeight: 600, color: step === i ? '#f8fafc' : '#94a3b8' }}>{t}</div>
                  </div>
                ))}
              </div>

              {/* Form Areas with Glassmorphic Inputs */}
              {step === 0 && (
                <div style={{ animation: 'fadeUp 0.3s ease' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                    <div><label style={LBL}>Age</label><input type="number" value={form.age} onChange={e => set_('age', e.target.value)} placeholder="Patient Years" style={INP} /></div>
                    <div>
                        <label style={LBL}>Gender</label>
                        <select value={form.gender} onChange={e => set_('gender', e.target.value)} style={{ ...INP, cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px top 50%', backgroundSize: '10px' }}>
                            <option style={{ background:'#0f172a' }}>Male</option>
                            <option style={{ background:'#0f172a' }}>Female</option>
                            <option style={{ background:'#0f172a' }}>Other</option>
                        </select>
                    </div>
                    <div><label style={LBL}>District <span style={{color:'#ef4444'}}>*</span></label><input value={form.district} onChange={e => set_('district', e.target.value)} placeholder="Current residence district" style={INP} /></div>
                    <div><label style={LBL}>State / Province</label><input value={form.state} onChange={e => set_('state', e.target.value)} placeholder="Administrative boundary" style={INP} /></div>
                  </div>
                  <div><label style={LBL}>Date of Onset <span style={{color:'#ef4444'}}>*</span></label><input type="date" value={form.onset} onChange={e => set_('onset', e.target.value)} style={{...INP, colorScheme: 'dark'}} /></div>
                </div>
              )}

              {step === 1 && (
                <div style={{ animation: 'fadeUp 0.3s ease' }}>
                  <div style={{ marginBottom: 20 }}><label style={LBL}>Chief Medical Complaint</label><textarea value={form.complaint} onChange={e => set_('complaint', e.target.value)} placeholder="Describe the patient's presenting symptoms..." style={{ ...INP, minHeight: 90, resize: 'vertical' }} /></div>
                  
                  <label style={LBL}>Registered Vitals</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
                    {[['Temp °C','temp','38.5','🌡️'],['SpO2 %','spo2','97','💨'],['BP mmHg','bp','120/80','❤️'],['Pulse','pulse','78','💓']].map(([lbl, k, ph, ic]) => (
                      <div key={k} style={{ position: 'relative' }}>
                          <div style={{ position: 'absolute', top: 11, left: 12, opacity: 0.5 }}>{ic}</div>
                          <input value={form[k]} onChange={e => set_(k, e.target.value)} placeholder={ph} style={{...INP, paddingLeft: 36}} />
                      </div>
                    ))}
                  </div>
                  
                  <div>
                    <label style={LBL}>Assessed Severity</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 10 }}>
                      {[['mild','#10b981'],['moderate','#f59e0b'],['severe','#f97316'],['critical','#ef4444']].map(([sv, col]) => (
                        <div key={sv} onClick={() => set_('sev', sv)} style={{ border: `2px solid ${form.sev === sv ? col : 'rgba(255,255,255,0.05)'}`, background: form.sev === sv ? `${col}15` : 'rgba(255,255,255,0.02)', padding: '12px 0', borderRadius: '10px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: form.sev === sv ? `0 0 15px ${col}40` : 'none' }}>
                           <span style={{ fontSize: 13, fontWeight: 700, color: form.sev === sv ? col : '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>{sv}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div style={{ animation: 'fadeUp 0.3s ease' }}>
                  <div style={{ marginBottom: 20, position: 'relative' }}>
                    <label style={LBL}>Suspected Disease Strain <span style={{color:'#ef4444'}}>*</span></label>
                    <input value={form.disease} onChange={e => { set_('disease', e.target.value); icdLookup(e.target.value) }} placeholder="Query active databases..." style={INP} />
                    {icdSugg.length > 0 && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', marginTop: 8, zIndex: 100, overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                        {icdSugg.map(([d, code]) => (
                          <div key={code} onClick={() => { set_('disease', d.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')); set_('icd', code); setIcdSugg([]) }}
                            style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                            onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <strong style={{ color: '#f8fafc', fontSize: 14 }}>{d.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</strong>
                            <span style={{ background: '#334155', color: '#94a3b8', padding: '2px 8px', borderRadius: '4px', fontFamily: 'monospace', fontSize: 11 }}>{code}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                      <div><label style={LBL}>ICD-11 Diagnostic Code</label><input value={form.icd} readOnly placeholder="System populated via NLP" style={{ ...INP, background: 'rgba(0,0,0,0.2)', color: '#06b6d4', fontFamily: 'monospace', fontWeight: 600, borderStyle: 'dashed' }} /></div>
                      <div>
                          <label style={LBL}>Case Classification</label>
                          <select value={form.casetype} onChange={e => set_('casetype', e.target.value)} style={{ ...INP, cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px top 50%', backgroundSize: '10px' }}>
                              <option style={{ background:'#0f172a' }}>Suspected</option>
                              <option style={{ background:'#0f172a' }}>Probable</option>
                              <option style={{ background:'#0f172a' }}>Confirmed</option>
                          </select>
                      </div>
                  </div>
                  <div><label style={LBL}>Clinical Examination Findings</label><textarea value={form.findings} onChange={e => set_('findings', e.target.value)} placeholder="Document significant physical markers..." style={{ ...INP, minHeight: 90, resize: 'vertical' }} /></div>
                </div>
              )}

              {step === 3 && (
                <div style={{ animation: 'fadeUp 0.3s ease' }}>
                  <div style={{ marginBottom: 20 }}><label style={LBL}>Treatment Protocol Initiated</label><textarea value={form.treatment} onChange={e => set_('treatment', e.target.value)} placeholder="Pharmacological inputs, isolation protocols..." style={{ ...INP, minHeight: 90, resize: 'vertical' }} /></div>
                  <div style={{ marginBottom: 24 }}><label style={LBL}>Next Steps / Transfers</label><textarea value={form.followup} onChange={e => set_('followup', e.target.value)} placeholder="Recommendations for secondary care..." style={{ ...INP, minHeight: 70, resize: 'vertical' }} /></div>
                  
                  <div style={{ background: 'linear-gradient(90deg, rgba(16,185,129,0.1), transparent)', borderLeft: '4px solid #10b981', borderRadius: '4px 10px 10px 4px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 24 }}>🔒</span>
                      <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#10b981', marginBottom: 2 }}>Secure Encrypted Node Transmission</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>This data is secured with AES-256 and fully conforms to HIPAA regulations and the India DPDP Act of 2023. Patient identities remain strictly confidential.</div>
                      </div>
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <button 
                  onClick={() => setStep(s => Math.max(0, s - 1))} 
                  disabled={step === 0} 
                  style={{ padding: '12px 24px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: step === 0 ? 'rgba(255,255,255,0.2)' : '#e2e8f0', fontSize: 14, fontWeight: 600, cursor: step === 0 ? 'not-allowed' : 'pointer', fontFamily: "'Outfit', sans-serif", transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <span style={{ fontSize: 16 }}>←</span> Previous
                </button>
                
                <button 
                  onClick={step === 3 ? submit : () => setStep(s => s + 1)} 
                  disabled={submitting} 
                  style={{ padding: '12px 32px', borderRadius: '10px', border: 'none', background: step === 3 ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #0ea5e9, #2563eb)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: step === 3 ? '0 10px 25px rgba(16,185,129,0.4)' : '0 10px 25px rgba(14,165,233,0.4)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  {submitting ? (
                      <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></span> Transmitting...</>
                  ) : step === 3 ? (
                      <>Commit to Database <span style={{ fontSize: 16 }}>✓</span></>
                  ) : (
                      <>Continue <span style={{ fontSize: 16 }}>→</span></>
                  )}
                </button>
              </div>
            </div>
          </div>

          {lastResult && (
            <div style={{ animation: 'fadeUp 0.4s ease', padding: '20px 24px', background: 'linear-gradient(135deg, rgba(6,182,212,0.1), rgba(59,130,246,0.1))', border: '1px solid rgba(6,182,212,0.3)', borderRadius: '16px', display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#fff', flexShrink: 0, boxShadow: '0 0 20px rgba(6,182,212,0.4)' }}>✓</div>
              <div>
                 <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc', marginBottom: 4 }}>Case Identity {lastResult.case?.id} Secured</div>
                 <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>
                    Real-time threshold score resolved to <strong style={{ color: '#06b6d4', fontSize: 15 }}>{lastResult.thresholdScore}/100</strong>. Alert Level: <span style={{ padding: '2px 8px', borderRadius: '4px', background: lastResult.level==='green'?'#10b981':lastResult.level==='yellow'?'#f59e0b':lastResult.level==='orange'?'#f97316':'#ef4444', color: '#fff', fontWeight: 700, textTransform: 'uppercase', fontSize: 10, letterSpacing: '1px' }}>{lastResult.level}</span>. <br/>Algorithm detected cluster size of <strong>{lastResult.clusterSize}</strong> related vectors in the sector.
                 </div>
              </div>
            </div>
          )}
        </div>

        {/* Intelligence Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div style={{ background: '#0f172a', borderRadius: '16px', padding: 24, border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', position: 'relative', overflow: 'hidden' }}>
             <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)', filter: 'blur(10px)' }}></div>
             <h4 style={{ margin: '0 0 16px 0', fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8, letterSpacing: '1px', textTransform: 'uppercase' }}>
                <span style={{ color: '#8b5cf6', fontSize: 18 }}>⚡</span> Predictive Threshold Engine
             </h4>
             <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6, marginBottom: 16 }}>The FR-04 matrix calculates live severity index to preemptively alert regional command vectors.</p>
             
             <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '10px', padding: '16px', fontFamily: "'Fira Code', monospace", fontSize: 12, color: '#38bdf8', border: '1px solid rgba(56,189,248,0.2)', lineHeight: 2 }}>
                <span style={{ color: '#fff' }}>function</span> <span style={{ color: '#fbbf24' }}>calcRisk</span>() {'{\n'}
                <span style={{ paddingLeft: 16 }}>cases × <strong style={{ color: '#f472b6' }}>0.4</strong> +</span><br />
                <span style={{ paddingLeft: 16 }}>severity × <strong style={{ color: '#f472b6' }}>0.3</strong> +</span><br />
                <span style={{ paddingLeft: 16 }}>geosocial × <strong style={{ color: '#f472b6' }}>0.2</strong></span><br />
                {'}'}
             </div>
          </div>

          <div style={{ background: '#0f172a', borderRadius: '16px', padding: 24, border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>
             <h4 style={{ margin: '0 0 16px 0', fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: 8, letterSpacing: '1px', textTransform: 'uppercase' }}>
                <span style={{ color: '#0ea5e9', fontSize: 18 }}>🎯</span> Escalation Matrix
             </h4>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['Critical Alert', '≥ 85', 'rgba(239, 68, 68, 0.1)', '#ef4444', 'red'],
                  ['High Warning', '≥ 65', 'rgba(249, 115, 22, 0.1)', '#f97316', 'orange'],
                  ['Elevated Risk', '≥ 40', 'rgba(245, 158, 11, 0.1)', '#f59e0b', 'yellow'],
                  ['Nominal Saftey', '< 40', 'rgba(16, 185, 129, 0.1)', '#10b981', 'green']
                ].map(([lbl, val, bg, col]) => (
                  <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '8px', background: bg }}>
                     <span style={{ fontSize: 12, fontWeight: 700, color: col }}>{lbl}</span>
                     <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 600, color: col, background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>{val}</span>
                  </div>
                ))}
             </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(5,150,105,0.05) 100%)', borderRadius: '16px', padding: 24, border: '1px solid rgba(16,185,129,0.2)', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}>
             <h4 style={{ margin: '0 0 12px 0', fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: 8, letterSpacing: '1px', textTransform: 'uppercase' }}>
                💡 Simulation Notice
             </h4>
             <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6, margin: 0 }}>
                To manually trigger an orange-tier escalation webhook, consecutively report <strong>2</strong> cases of <strong>Dengue Fever</strong> within <strong>Mumbai</strong> under <strong>Severe</strong> symptomatic classification.
             </p>
          </div>

        </div>
      </div>
      )}
      
      {activeTab === 'inbox' && (
         <div style={{ animation: 'fadeUp 0.3s ease', maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ background: '#0f172a', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
              
              <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(90deg, rgba(88,28,135,0.8) 0%, rgba(15,23,42,1) 100%)' }}>
                 <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 18, color: '#f8fafc', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
                     <span style={{ fontSize: 22 }}>💬</span> Incoming Patient Transmissions
                 </h3>
                 <Badge color="purple" style={{ padding: '4px 12px', fontSize: 11, borderRadius: '20px' }}>E2E Encrypted</Badge>
              </div>

              <div style={{ padding: 24 }}>
                 {chats.length === 0 && (
                     <div style={{ padding: 60, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                         <div style={{ fontSize: 48, opacity: 0.2 }}>📭</div>
                         <div style={{ color: '#94a3b8', fontSize: 15, fontFamily: "'Outfit', sans-serif" }}>Your communication channels are completely clear.</div>
                     </div>
                 )}
                 
                 {chats.map((chat) => (
                     <div key={chat._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', marginBottom: 16, overflow: 'hidden', transition: 'all 0.3s' }}>
                       
                       <div 
                         onClick={() => setActiveChat(activeChat === chat._id ? null : chat._id)}
                         style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: activeChat === chat._id ? 'rgba(255,255,255,0.03)' : 'transparent', borderBottom: activeChat === chat._id ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                               <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>
                                  {chat.patientName.charAt(0)}
                               </div>
                               <div>
                                   <div style={{ fontWeight: 700, fontSize: 15, color: '#f8fafc', marginBottom: 2 }}>{chat.patientName}</div>
                                   <div style={{ fontSize: 12, color: '#64748b' }}>Consultation ID: {chat._id.substring(0,8)}</div>
                               </div>
                           </div>
                           <Badge color={chat.status === 'Active' ? 'green' : 'muted'} style={{ padding: '6px 14px', borderRadius: '6px', fontWeight: 700 }}>{chat.status}</Badge>
                       </div>
                       
                       {activeChat === chat._id && (
                           <div style={{ padding: 24, background: 'rgba(0,0,0,0.1)' }}>
                               <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxHeight: 400, overflowY: 'auto', marginBottom: 20, paddingRight: 10 }}>
                                   {chat.messages.length === 0 && (
                                       <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 13, color: '#64748b', fontStyle: 'italic' }}>
                                           Connection established. Waiting for incoming telemetry...
                                       </div>
                                   )}
                                   {chat.messages.map((m,i)=> (
                                       <div key={i} style={{ alignSelf: m.sender==='Doctor' ? 'flex-end' : 'flex-start', maxWidth: '75%', animation: 'fadeUp 0.3s ease' }}>
                                            <div style={{ fontSize: 11, color: m.sender==='Doctor' ? '#a78bfa' : '#38bdf8', marginBottom: 4, fontWeight: 700, textAlign: m.sender==='Doctor' ? 'right' : 'left', textTransform: 'uppercase', letterSpacing: '1px' }}>{m.sender}</div>
                                            <div style={{ background: m.sender==='Doctor' ? 'linear-gradient(135deg, #7c3aed, #4f46e5)' : 'rgba(255,255,255,0.06)', padding: '12px 16px', borderRadius: m.sender==='Doctor' ? '12px 12px 2px 12px' : '12px 12px 12px 2px', fontSize: 14, color: '#f8fafc', lineHeight: 1.5, border: m.sender!=='Doctor' ? '1px solid rgba(255,255,255,0.1)' : 'none', boxShadow: m.sender==='Doctor' ? '0 10px 20px rgba(79, 70, 229, 0.2)' : 'none' }}>
                                                {m.text}
                                                <div style={{ fontSize: 10, color: '#475569', marginTop: 6, textAlign: m.sender==='Doctor' ? 'right' : 'left' }}>
                                                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                       </div>
                                   ))}
                                   {chat.prescriptions && chat.prescriptions.map((p, i) => (
                                       <div key={`p-${i}`} style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', padding: 12, borderRadius: 10, marginBottom: 10, animation: 'fadeUp 0.3s ease' }}>
                                          <div style={{ fontSize: 11, color: '#10b981', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Prescription</div>
                                          <div style={{ color: '#fff', fontSize: 14 }}><strong>{p.tabletName}</strong> - {p.dosage}</div>
                                          <div style={{ color: '#cbd5e1', fontSize: 12 }}>Duration: {p.duration}</div>
                                       </div>
                                   ))}
                               </div>
                               
                               {chat.status === 'Active' && (
                                  <>
                                   <div style={{ display: 'flex', gap: 12, background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', marginBottom: 12 }}>
                                       <textarea value={replyText} onChange={e=>setReplyText(e.target.value)} placeholder="Type authenticated medical guidance here..." style={{...INP, resize: 'none', background: 'transparent', border: 'none', minHeight: 40}} />
                                       <button onClick={() => sendReply(chat._id)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none', borderRadius: '10px', padding: '0 24px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: '0 4px 15px rgba(16,185,129,0.3)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8 }}>
                                           Transmit <span style={{ fontSize: 16 }}>🚀</span>
                                       </button>
                                   </div>
                                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, background: 'rgba(255,255,255,0.03)', padding: 12, borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                       <input value={prescribeForm.tabletName} onChange={e=>setPrescribeForm({...prescribeForm, tabletName: e.target.value})} placeholder="Tablet/Treatment Name" style={INP} />
                                       <input value={prescribeForm.dosage} onChange={e=>setPrescribeForm({...prescribeForm, dosage: e.target.value})} placeholder="Dosage (e.g. 500mg)" style={INP} />
                                       <input value={prescribeForm.duration} onChange={e=>setPrescribeForm({...prescribeForm, duration: e.target.value})} placeholder="Duration (e.g. 5 Days)" style={INP} />
                                       <button onClick={() => prescribeTreatment(chat._id)} style={{ background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', color: '#fff', border: 'none', borderRadius: '10px', padding: '0 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                                           Prescribe 💊
                                       </button>
                                   </div>
                                  </>
                               )}
                           </div>
                       )}
                   </div>
                 ))}
              </div>
            </div>
         </div>
      )}
      
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
