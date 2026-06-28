import { useState, useEffect } from 'react'
import { Badge } from '../components/UI'
import { patients as patientsApi, consultations as consultationsApi, ai as aiApi } from '../utils/api'
import { useAuth } from '../hooks/useAuth'

const INP = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, padding: '10px 14px', outline: 'none', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }
const LBL = { display: 'block', fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8, fontFamily: "'JetBrains Mono', monospace" }

export default function PatientPortalPage({ onToast }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [vitalsForm, setVitalsForm] = useState({ temperature: '', bloodPressure: '', heartRate: '', spo2: '' })
  const [submitting, setSubmitting] = useState(false)
  const [chats, setChats] = useState([])
  const [doctors, setDoctors] = useState([])
  const [newChatDoctorId, setNewChatDoctorId] = useState('')
  const [replyText, setReplyText] = useState('')
  const [activeChat, setActiveChat] = useState(null)
  const [activeTab, setActiveTab] = useState('vitals') // 'vitals' | 'consultations' | 'vaccinations'
  const [aiInsights, setAiInsights] = useState('')
  const [loadingAi, setLoadingAi] = useState(false)
  const [searchId, setSearchId] = useState('')
  const [searching, setSearching] = useState(false)
  const [viewingPatient, setViewingPatient] = useState(null)
  const [vacForm, setVacForm] = useState({ name: '', status: 'Completed', date: new Date().toISOString().split('T')[0] })
  const { user } = useAuth()

  useEffect(() => { loadData() }, [])

  async function loadData(targetId = null) {
    setLoading(true)
    try {
      let profRes;
      if (targetId) {
        profRes = await patientsApi.getById(targetId)
        setViewingPatient(profRes)
      } else {
        profRes = await patientsApi.getProfile()
        setViewingPatient(null)
      }
      
      const [chatRes, docRes] = await Promise.all([
        consultationsApi.list(),
        consultationsApi.doctors()
      ])
      setData(profRes)
      setChats(chatRes || [])
      setDoctors(docRes || [])
    } catch (e) {
      if (onToast) onToast('⚠ Could not load patient data')
    }
    setLoading(false)
  }

  async function handleSearch(e) {
    e.preventDefault()
    if (!searchId.trim()) return
    setSearching(true)
    try {
        const p = await patientsApi.search(searchId.trim())
        if (p) {
            loadData(p.id)
            if (onToast) onToast(`✓ Patient found: ${p.name}`)
        }
    } catch (e) {
        if (onToast) onToast('⚠ Patient not found or access denied')
    }
    setSearching(false)
  }

  async function addVaccination(e) {
    e.preventDefault()
    if (!vacForm.name) return
    setSubmitting(true)
    try {
      const targetId = data.userId || data.id;
      const updated = await patientsApi.addVaccination(targetId, {
        name: vacForm.name,
        status: vacForm.status,
        dateAdministered: vacForm.date
      })
      // Reload specific data
      if (viewingPatient) loadData(targetId)
      else loadData()
      
      setVacForm({ name: '', status: 'Completed', date: new Date().toISOString().split('T')[0] })
      if (onToast) onToast('✓ Vaccination record added')
    } catch (e) {
      if (onToast) onToast('⚠ Error adding vaccination')
    }
    setSubmitting(false)
  }

  async function submitVitals(e) {
    e.preventDefault()
    if (!vitalsForm.temperature || !vitalsForm.bloodPressure) {
      if (onToast) onToast('⚠ Temperature and Blood Pressure are required'); return
    }
    setSubmitting(true)
    try {
      const updated = await patientsApi.addVitals({
        temperature: parseFloat(vitalsForm.temperature),
        bloodPressure: vitalsForm.bloodPressure,
        heartRate: parseInt(vitalsForm.heartRate) || 0,
        spo2: parseInt(vitalsForm.spo2) || 0
      })
      setData(updated)
      setVitalsForm({ temperature: '', bloodPressure: '', heartRate: '', spo2: '' })
      if (onToast) onToast('✓ Vitals saved successfully')
    } catch (e) {
      if (onToast) onToast('⚠ Error saving vitals')
    }
    setSubmitting(false)
  }

  async function startConsultation() {
    if (!newChatDoctorId) return onToast('⚠ Please select a doctor')
    try {
      const chat = await consultationsApi.start(newChatDoctorId)
      setChats(prev => prev.some(c => c._id === chat._id) ? prev : [chat, ...prev])
      setActiveChat(chat._id)
      setNewChatDoctorId('')
      onToast('✓ Consultation started')
    } catch (e) {
      onToast('⚠ ' + e.message)
    }
  }

  async function sendReply(id) {
    if (!replyText.trim()) return
    try {
      const updated = await consultationsApi.message(id, replyText)
      setChats(chats.map(c => c._id === id ? updated : c))
      setReplyText('')
    } catch (e) { onToast('⚠ Error sending message') }
  }

  async function getVaccinationInsights() {
    if (!data?.vaccinations?.length) return onToast('⚠ No vaccination data available');
    setLoadingAi(true);
    try {
      const res = await aiApi.vaccinationInsights(data.vaccinations);
      setAiInsights(res.insights);
    } catch (e) {
      onToast('⚠ Error getting AI insights');
    }
    setLoadingAi(false);
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 350, gap: 16 }}>
      <div style={{ display: 'flex', gap: 6 }}>{[0,1,2].map(i => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#0ea5e9', display: 'inline-block', animation: `pulse 1s ${i*.2}s infinite` }} />)}</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#475569' }}>Loading Personal Health Portfolio...</div>
    </div>
  )

  if (!data) return <div style={{ textAlign: 'center', padding: 60, color: '#475569', fontSize: 14 }}>No patient records found.</div>

  const latestVital = data.vitals?.length ? data.vitals[data.vitals.length - 1] : null
  const activeConsultations = chats.filter(c => c.status === 'Active').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeUp .4s ease' }}>

      {/* Staff Search Header */}
      {['doctor', 'nurse', 'superadmin'].includes(user?.role) && (
        <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <div style={{ flexShrink: 0, fontSize: 18 }}>🔍</div>
            <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', gap: 12 }}>
                <input 
                    placeholder="Identify patient by ID (e.g. usr001)..." 
                    value={searchId}
                    onChange={e => setSearchId(e.target.value)}
                    style={{ ...INP, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <button type="submit" disabled={searching} style={{ padding: '0 20px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", fontSize: 13, whiteSpace: 'nowrap' }}>
                    {searching ? 'Finding...' : 'Identify Patient'}
                </button>
                {viewingPatient && (
                    <button type="button" onClick={() => { setViewingPatient(null); setSearchId(''); loadData(); }} style={{ padding: '0 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#64748b', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}>Reset</button>
                )}
            </form>
        </div>
      )}

      {/* Patient Identity Card */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: 18, border: '1px solid rgba(255,255,255,0.08)', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: data.color || 'linear-gradient(135deg, #0ea5e9, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }}>
                  {data.avatar || (data.name ? data.name.charAt(0) : 'P')}
              </div>
              <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h2 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>{data.name || 'Personal Health Profile'}</h2>
                    {viewingPatient && <Badge color="blue">Viewing Mode</Badge>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#0ea5e9', fontWeight: 700, background: 'rgba(14,165,233,0.1)', padding: '2px 8px', borderRadius: 4 }}>ID: {data.id || data.userId}</div>
                    <div style={{ fontSize: 12, color: '#475569' }}>Registered {new Date(data.createdAt).toLocaleDateString()}</div>
                  </div>
              </div>
          </div>
          {!viewingPatient && (
              <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px', marginBottom: 4 }}>Account Status</div>
                  <Badge color="green">Active Portfolio</Badge>
              </div>
          )}
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        {[
          { label: 'Blood Pressure', val: latestVital?.bloodPressure || '--', icon: '❤️', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
          { label: 'Temperature', val: latestVital ? `${latestVital.temperature}°C` : '--', icon: '🌡️', color: '#f97316', bg: 'rgba(249,115,22,0.15)' },
          { label: 'SpO2', val: latestVital ? `${latestVital.spo2}%` : '--', icon: '💨', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
          { label: 'Active Chats', val: activeConsultations, icon: '💬', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
        ].map((m, i) => (
          <div key={i} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
            <div style={{ width: 48, height: 48, borderRadius: 12, background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{m.icon}</div>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, fontWeight: 800, color: m.color, lineHeight: 1 }}>{m.val}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontWeight: 600 }}>{m.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 8, background: 'rgba(15,23,42,0.8)', padding: 6, borderRadius: 12, width: 'fit-content', border: '1px solid rgba(255,255,255,0.05)' }}>
        {[['vitals','📊','Vitals & History'],['vaccinations','💉','Vaccinations'],['consultations','💬','Doctor Consultations']].map(([id, ic, lbl]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{ padding: '10px 22px', borderRadius: 9, border: 'none', background: activeTab === id ? 'linear-gradient(135deg, #0ea5e9, #6366f1)' : 'transparent', color: activeTab === id ? '#fff' : '#64748b', fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.25s', boxShadow: activeTab === id ? '0 4px 15px rgba(14,165,233,0.35)' : 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
            {ic} {lbl}
          </button>
        ))}
      </div>

      {/* Vitals Tab */}
      {activeTab === 'vitals' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Vitals Timeline */}
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>📋 Health Record Timeline</h3>
              <Badge color="blue">Past Submissions</Badge>
            </div>
            <div style={{ padding: 22 }}>
              {!data.vitals?.length ? (
                <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.4 }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📊</div>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, color: '#f1f5f9', marginBottom: 4 }}>No vitals recorded yet</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Submit your first reading using the form →</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.vitals.slice().reverse().map((v, i) => {
                    const bpHigh = parseInt(v.bloodPressure) > 130
                    const spo2Low = v.spo2 < 95
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(14,165,233,0.2)'}
                        onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'}
                      >
                        <div style={{ textAlign: 'center', minWidth: 52, background: 'rgba(255,255,255,0.04)', padding: '8px 6px', borderRadius: 9 }}>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#0ea5e9', fontWeight: 600 }}>{new Date(v.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</div>
                          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#475569' }}>{new Date(v.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
                          {[
                            { label: 'Temp', val: `${v.temperature}°C`, color: '#f97316' },
                            { label: 'BP', val: v.bloodPressure, color: bpHigh ? '#f87171' : '#34d399' },
                            { label: 'HR', val: `${v.heartRate} bpm`, color: '#a78bfa' },
                            { label: 'SpO2', val: `${v.spo2}%`, color: spo2Low ? '#f87171' : '#34d399' },
                          ].map(m => (
                            <div key={m.label}>
                              <div style={{ fontSize: 10, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{m.label}</div>
                              <div style={{ fontSize: 15, fontWeight: 800, color: m.color, fontFamily: "'Outfit', sans-serif" }}>{m.val}</div>
                            </div>
                          ))}
                        </div>
                        {i === 0 && <Badge color="green">Latest</Badge>}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Log Vitals Sidebar */}
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', alignSelf: 'start' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(14,165,233,0.1), transparent)' }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>🩺 Log Daily Vitals</h3>
            </div>
            <form onSubmit={submitVitals} style={{ padding: 22 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div style={{ gridColumn: '1/-1' }}><label style={LBL}>Temperature (°C) *</label><input type="number" step="0.1" value={vitalsForm.temperature} onChange={e => setVitalsForm({...vitalsForm, temperature: e.target.value})} placeholder="36.5" style={INP} required /></div>
                <div style={{ gridColumn: '1/-1' }}><label style={LBL}>Blood Pressure *</label><input value={vitalsForm.bloodPressure} onChange={e => setVitalsForm({...vitalsForm, bloodPressure: e.target.value})} placeholder="120/80 mmHg" style={INP} required /></div>
                <div><label style={LBL}>Heart Rate</label><input type="number" value={vitalsForm.heartRate} onChange={e => setVitalsForm({...vitalsForm, heartRate: e.target.value})} placeholder="72 bpm" style={INP} /></div>
                <div><label style={LBL}>SpO2 (%)</label><input type="number" value={vitalsForm.spo2} onChange={e => setVitalsForm({...vitalsForm, spo2: e.target.value})} placeholder="98" style={INP} /></div>
              </div>
              <button type="submit" disabled={submitting} style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #6366f1)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1, fontFamily: "'Outfit', sans-serif", boxShadow: '0 6px 20px rgba(14,165,233,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {submitting ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }} /> Saving...</> : '💾 Save Vitals'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Consultations Tab */}
      {activeTab === 'consultations' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Chat Threads */}
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(90deg, rgba(139,92,246,0.12), transparent)' }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>💬 My Consultations</h3>
              <Badge color="purple">E2E Encrypted</Badge>
            </div>
            <div style={{ padding: 22 }}>
              {chats.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.4 }}>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>📭</div>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, color: '#f1f5f9', marginBottom: 4 }}>No consultations yet</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Use the form to start a new one →</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {chats.map(chat => (
                    <div key={chat._id} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${activeChat === chat._id ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.06)'}`, borderRadius: 12, overflow: 'hidden', transition: 'all 0.2s' }}>
                      <div onClick={() => setActiveChat(activeChat === chat._id ? null : chat._id)} style={{ padding: '14px 18px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: activeChat === chat._id ? 'rgba(139,92,246,0.07)' : 'transparent' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 14 }}>
                            {chat.doctorName.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>Dr. {chat.doctorName}</div>
                            <div style={{ fontSize: 11, color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>{chat.messages.length} message{chat.messages.length !== 1 ? 's' : ''}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Badge color={chat.status === 'Active' ? 'green' : 'muted'}>{chat.status}</Badge>
                          <span style={{ fontSize: 10, color: '#475569', transform: activeChat === chat._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
                        </div>
                      </div>

                      {activeChat === chat._id && (
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: 18, background: 'rgba(0,0,0,0.15)' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 300, overflowY: 'auto', marginBottom: 16, paddingRight: 4 }}>
                            {chat.messages.length === 0 && <div style={{ textAlign: 'center', fontSize: 12, color: '#475569', fontStyle: 'italic', padding: '20px 0' }}>No messages yet. Send the first one!</div>}
                            {chat.messages.map((m,i) => (
                              <div key={i} style={{ alignSelf: m.sender === 'Patient' ? 'flex-end' : 'flex-start', maxWidth: '75%', animation: 'fadeUp 0.3s ease' }}>
                                <div style={{ fontSize: 10, color: m.sender === 'Patient' ? '#38bdf8' : '#a78bfa', marginBottom: 4, fontWeight: 700, textAlign: m.sender === 'Patient' ? 'right' : 'left', textTransform: 'uppercase', letterSpacing: '1px' }}>{m.sender}</div>
                                <div style={{ background: m.sender === 'Patient' ? 'linear-gradient(135deg, #0ea5e9, #2563eb)' : 'rgba(255,255,255,0.07)', padding: '10px 14px', borderRadius: m.sender === 'Patient' ? '12px 12px 2px 12px' : '12px 12px 12px 2px', fontSize: 13, color: '#f8fafc', lineHeight: 1.5, border: m.sender !== 'Patient' ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
                                  {m.text}
                                </div>
                                <div style={{ fontSize: 10, color: '#334155', marginTop: 4, textAlign: m.sender === 'Patient' ? 'right' : 'left' }}>
                                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            ))}
                            {chat.prescriptions && chat.prescriptions.map((p, i) => (
                                <div key={`p-${i}`} style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', padding: 12, borderRadius: 10, marginBottom: 10, animation: 'fadeUp 0.3s ease', alignSelf: 'flex-start', maxWidth: '75%' }}>
                                  <div style={{ fontSize: 11, color: '#10b981', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase' }}>Prescription 💊</div>
                                  <div style={{ color: '#fff', fontSize: 14 }}><strong>{p.tabletName}</strong> - {p.dosage}</div>
                                  <div style={{ color: '#cbd5e1', fontSize: 12 }}>Duration: {p.duration}</div>
                                </div>
                            ))}
                          </div>
                          {chat.status === 'Active' && (
                            <div style={{ display: 'flex', gap: 10, background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 10, border: '1px solid rgba(255,255,255,0.05)' }}>
                              <input value={replyText} onChange={e => setReplyText(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendReply(chat._id)} placeholder="Type your message..." style={{ ...INP, flex: 1, background: 'transparent', border: 'none', padding: '6px 4px' }} />
                              <button onClick={() => sendReply(chat._id)} style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(139,92,246,0.35)' }}>Send 🚀</button>
                            </div>
                          )}
                          {chat.status === 'Closed' && <div style={{ textAlign: 'center', fontSize: 12, color: '#475569', padding: '10px 0' }}>This consultation has been closed by the doctor.</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Start New Consultation Sidebar */}
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', alignSelf: 'start' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(16,185,129,0.1), transparent)' }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>🩺 New Consultation</h3>
            </div>
            <div style={{ padding: 22 }}>
              <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, marginBottom: 16 }}>Select a verified doctor to start a secure, encrypted consultation thread.</p>
              <label style={LBL}>Choose a Doctor</label>
              <select value={newChatDoctorId} onChange={e => setNewChatDoctorId(e.target.value)} style={{ ...INP, marginBottom: 14, cursor: 'pointer' }}>
                <option value="" style={{ background: '#0f172a' }}>Select a doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id} style={{ background: '#0f172a' }}>
                    {d.name} {d.medicalLicense ? '✓ Verified' : ''}
                  </option>
                ))}
              </select>
              <button onClick={startConsultation} disabled={!newChatDoctorId} style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: !newChatDoctorId ? 'rgba(255,255,255,0.06)' : 'linear-gradient(135deg, #10b981, #059669)', color: !newChatDoctorId ? '#475569' : '#fff', fontSize: 14, fontWeight: 700, cursor: !newChatDoctorId ? 'not-allowed' : 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: newChatDoctorId ? '0 6px 20px rgba(16,185,129,0.35)' : 'none', transition: 'all 0.2s' }}>
                Request Consultation 💬
              </button>

              {doctors.length === 0 && (
                <div style={{ marginTop: 16, padding: '12px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, fontSize: 12, color: '#fbbf24' }}>
                  ⚠ No verified doctors registered. Doctors need medical licenses to appear here.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Vaccinations Tab */}
      {activeTab === 'vaccinations' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
             <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(90deg, rgba(14,165,233,0.12), transparent)' }}>
               <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>💉 Vaccination Records</h3>
             </div>
             <div style={{ padding: 22 }}>
               {!data.vaccinations?.length ? (
                 <div style={{ textAlign: 'center', padding: '40px 0', opacity: 0.4 }}>
                   <div style={{ fontSize: 40, marginBottom: 10 }}>💉</div>
                   <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, color: '#f1f5f9', marginBottom: 4 }}>No vaccinations recorded</div>
                 </div>
               ) : (
                 <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                   {data.vaccinations.map((v, i) => (
                     <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
                       <div>
                         <div style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>{v.name}</div>
                         <div style={{ fontSize: 12, color: '#64748b' }}>Administered: {v.dateAdministered ? new Date(v.dateAdministered).toLocaleDateString() : 'N/A'}</div>
                       </div>
                       <Badge color={v.status === 'Completed' ? 'green' : v.status === 'Pending' ? 'orange' : 'red'}>{v.status}</Badge>
                     </div>
                   ))}
                 </div>
               )}
             </div>
          </div>

          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', alignSelf: 'start' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(139,92,246,0.1), transparent)' }}>
              <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>🧠 AI Insights</h3>
            </div>
            <div style={{ padding: 22 }}>
              <p style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.6, marginBottom: 16 }}>Our Gemini AI analyzes your records against standard health guidelines to suggest potential immunization boosters or gaps.</p>
              <button onClick={getVaccinationInsights} disabled={loadingAi || !data.vaccinations?.length} style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #8b5cf6, #d946ef)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: (loadingAi || !data.vaccinations?.length) ? 'not-allowed' : 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: '0 6px 20px rgba(139,92,246,0.35)', transition: 'all 0.2s', opacity: (loadingAi || !data.vaccinations?.length) ? 0.6 : 1 }}>
                {loadingAi ? 'Analyzing...' : 'Generate AI Report ✨'}
              </button>
              {aiInsights && (
                <div style={{ marginTop: 20, padding: 14, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap', animation: 'fadeUp 0.4s ease' }}>
                  {aiInsights}
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(139,92,246,0.2)', fontSize: 10, color: '#64748b', fontStyle: 'italic' }}>
                    * These are automated suggestions for reference only. Please discuss any findings with your healthcare provider.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Add Vaccination Sidebar (Staff Only) */}
          {['doctor', 'nurse', 'superadmin'].includes(user?.role) && (
            <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', alignSelf: 'start', gridColumn: '2' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(16,185,129,0.1), transparent)' }}>
                    <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 15, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>💉 Add Vaccine Record</h3>
                </div>
                <form onSubmit={addVaccination} style={{ padding: 22 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                        <div><label style={LBL}>Vaccine Name</label><input placeholder="e.g. Covaxin, BCG" value={vacForm.name} onChange={e => setVacForm({...vacForm, name: e.target.value})} style={INP} required /></div>
                        <div><label style={LBL}>Status</label><select value={vacForm.status} onChange={e => setVacForm({...vacForm, status: e.target.value})} style={INP}><option value="Completed">Completed</option><option value="Pending">Pending</option><option value="Overdue">Overdue</option></select></div>
                        <div><label style={LBL}>Date Administered</label><input type="date" value={vacForm.date} onChange={e => setVacForm({...vacForm, date: e.target.value})} style={INP} /></div>
                    </div>
                    <button type="submit" disabled={submitting} style={{ width: '100%', padding: '11px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: '0 4px 15px rgba(16,185,129,0.3)' }}>
                        {submitting ? 'Saving...' : '💾 Add Record'}
                    </button>
                </form>
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
