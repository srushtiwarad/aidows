import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './hooks/useAuth'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import OverviewPage from './pages/OverviewPage'
import AlertsPage from './pages/AlertsPage'
import ChatbotPage from './pages/ChatbotPage'
import DoctorPage from './pages/DoctorPage'
import { DiseasesPage, CountriesPage } from './pages/DataPages'
import { AnalyticsPage, MLPage, ReportsPage, AdminPage, SettingsPage, PlaceholderPage } from './pages/AnalyticsPages'
import WHOFeedPage from './pages/WHOFeedPage'
import MapPage from './pages/MapPage'
import SymptomPage from './pages/SymptomPage'
import MedicinePage from './pages/MedicinePage'
import PatientPortalPage from './pages/PatientPortalPage'
import VaccinationPage from './pages/VaccinationPage'
import OutbreakPage from './pages/OutbreakPage'
import { Toast } from './components/UI'
import { alerts as alertsApi } from './utils/api'

const PAGE_TITLES = {
  overview:'Dashboard Overview', alerts:'Outbreak Alerts', map:'Outbreak Map',
  analytics:'Analytics & Trends', symptom:'Symptom Checker', medicine:'Medicine Lookup',
  doctor:'Case Reporter', diseases:'Disease Library', countries:'Global Disease Burden',
  chatbot:'AI Assistant', ml:'ML Predictions', reports:'Reports & Export',
  admin:'Admin Panel', patient:'Patient Portal', vaccination:'Vaccination Tracker',
  outbreak:'Outbreak Investigation', settings:'System Settings', who:'WHO Live Feed',
}
const PAGE_SUB = {
  overview:'Real-time outbreak surveillance · India focus',
  alerts:'Active outbreak alerts with risk scores',
  map:'Geographic outbreak distribution',
  analytics:'Multi-disease trends · Age distribution · Weekly patterns',
  symptom:'AI-powered differential diagnosis engine',
  medicine:'Clinical pharmacology reference with Claude AI',
  doctor:'Structured case intake with threshold engine',
  diseases:'12 tracked diseases · ICD-11 codes · Radar profiles',
  countries:'Global DALYs · Case burden · Vaccination coverage',
  chatbot:'Claude AI clinical decision support',
  ml:'Random Forest · XGBoost · LSTM · Ensemble Meta',
  reports:'PDF export · Outbreak summaries · ML reports',
  admin:'User management · System stats · Audit log',
  patient:'Personal health history · Vitals · Vaccine schedule',
  vaccination:'Coverage tracking · Cold chain · State-level data',
  outbreak:'Contact tracing · R0 analysis · Cluster investigation',
  settings:'Profile · Security · Notifications · Privacy',
  who:'Live WHO Disease Outbreak News feed',
}

export default function App() {
  const { user, loading: authLoading, logout, canAccess } = useAuth()
  const [page, setPage] = useState('overview')
  const [alerts, setAlerts] = useState([])
  const [whoState, setWhoState] = useState({ items: [], loading: true, src: null, error: null })
  const [toast, setToast] = useState({ msg: '', visible: false })

  const showToast = useCallback((msg) => {
    setToast({ msg, visible: true })
    setTimeout(() => setToast({ msg: '', visible: false }), 2800)
  }, [])

  // Load alerts
  useEffect(() => {
    if (!user) return
    alertsApi.list()
      .then(d => setAlerts(d.alerts))
      .catch(e => console.error('Alerts load error:', e))
  }, [user])

  // Fetch WHO feed via backend
  useEffect(() => {
    if (!user) return
    setWhoState({ items: [], loading: true, src: null, error: null })
    fetch('/api/ai/who', {
      headers: { Authorization: 'Bearer ' + (localStorage.getItem('aideows_token') || '') }
    })
      .then(r => r.json())
      .then(d => {
        if (d.error && !d.items) throw new Error(d.error)
        setWhoState({ items: d.items || [], loading: false, src: d.src, error: null, lastFetch: new Date() })
      })
      .catch(e => {
        setWhoState({ items: STATIC_FALLBACK, loading: false, src: 'static-fallback', error: e.message })
      })
  }, [user])

  function navTo(id) {
    if (canAccess(id)) setPage(id)
    else showToast('⚠ Access denied for your role')
  }
  function ackAlert(id) { setAlerts(prev => prev.map(a => a.id === id ? { ...a, ack: true } : a)) }
  function addAlert(alert) {
    setAlerts(prev => {
      if (prev.some(a => !a.ack && a.dis === alert.dis && a.zone === alert.zone && a.auto)) return prev
      return [alert, ...prev]
    })
  }
  function refreshWHO() {
    setWhoState(s => ({ ...s, loading: true, error: null }))
    fetch('/api/ai/who?force=1', {
      headers: { Authorization: 'Bearer ' + (localStorage.getItem('aideows_token') || '') }
    })
      .then(r => r.json())
      .then(d => {
        setWhoState({ items: d.items || [], loading: false, src: d.src, error: null, lastFetch: new Date() })
        showToast(`✓ WHO feed refreshed · ${d.items?.length || 0} items via ${d.src}`)
      })
      .catch(e => {
        setWhoState(s => ({ ...s, loading: false, error: e.message }))
        showToast('⚠ WHO refresh failed: ' + e.message)
      })
  }

  const unacked = alerts.filter(a => !a.ack).length

  if (authLoading) return (
    <div style={{ position:'fixed', inset:0, background:'#f0f4f8', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
      <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg,#0080aa,#006b8f)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, animation:'loadPulse 1.5s ease-in-out infinite' }}>🏥</div>
      <div style={{ width:220, height:3, background:'#f1f5f9', borderRadius:3, overflow:'hidden' }}>
        <div style={{ height:'100%', background:'linear-gradient(90deg,#0080aa,#e85520)', borderRadius:3, animation:'loadFill 2s ease forwards' }}/>
      </div>
      <div style={{ fontFamily:'monospace', fontSize:11, color:'#6b7f96' }}>Loading AIDEOWS v2…</div>
    </div>
  )

  if (!user) return <LoginPage />

  const p = { alerts, onAck: ackAlert, onToast: showToast, whoState, onNav: navTo }

  const PAGE_MAP = {
    overview:    <OverviewPage {...p} />,
    alerts:      <AlertsPage alerts={alerts} onAck={ackAlert} onToast={showToast} />,
    chatbot:     <ChatbotPage />,
    doctor:      <DoctorPage onToast={showToast} onAddAlert={addAlert} />,
    diseases:    <DiseasesPage />,
    countries:   <CountriesPage />,
    analytics:   <AnalyticsPage />,
    ml:          <MLPage onToast={showToast} />,
    reports:     <ReportsPage alerts={alerts} onToast={showToast} />,
    admin:       <AdminPage onToast={showToast} />,
    settings:    <SettingsPage onToast={showToast} onLogout={logout} />,
    who:         <WHOFeedPage whoState={whoState} onRefresh={refreshWHO} onToast={showToast} />,
    map:         <MapPage />,
    symptom:     <SymptomPage />,
    medicine:    <MedicinePage />,
    patient:     <PatientPortalPage />,
    vaccination: <VaccinationPage />,
    outbreak:    <OutbreakPage />,
  }

  return (
    <Layout page={page} onNav={navTo} unacked={unacked}>
      <div style={{ padding:'16px 18px', animation:'fadeUp .22s ease' }}>
        <div style={{ marginBottom:14 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, lineHeight:1.2 }}>
            {(PAGE_TITLES[page]||'').split(' ').map((w,i,arr) =>
              i===arr.length-1 ? <span key={i} style={{ color:'#0080aa' }}>{w}</span> : <span key={i}>{w} </span>
            )}
          </div>
          <div style={{ fontSize:9, color:'#6b7f96', marginTop:3, fontFamily:'monospace' }}>{PAGE_SUB[page]}</div>
          <div style={{ width:28, height:2, background:'#0080aa', borderRadius:2, marginTop:6 }}/>
        </div>
        {PAGE_MAP[page] || <PlaceholderPage title={PAGE_TITLES[page]} icon="📋" />}
      </div>
      <button onClick={() => navTo('chatbot')} title="Open AI Assistant"
        style={{ position:'fixed', bottom:18, right:18, width:48, height:48, borderRadius:'50%', background:'linear-gradient(135deg,#00d4ff,#0099cc)', border:'none', cursor:'pointer', fontSize:19, boxShadow:'0 4px 14px rgba(0,128,170,.3)', transition:'transform .15s', zIndex:200 }}
        onMouseOver={e=>e.currentTarget.style.transform='scale(1.12)'}
        onMouseOut={e=>e.currentTarget.style.transform='scale(1)'}
      >💬</button>
      <Toast msg={toast.msg} visible={toast.visible} />
    </Layout>
  )
}

const STATIC_FALLBACK = [
  { title:'Mpox (clade Ib) — DR Congo and affected countries', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'WHO monitoring mpox clade Ib. 67,000+ cases and 1,200+ deaths reported since 2023.', date:'Jan 2025', sev:'critical' },
  { title:'Cholera — Global situation update 2025', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'Active cholera outbreaks in 40+ countries. Highest burden: Sudan, Ethiopia, Nigeria, Yemen.', date:'Jan 2025', sev:'critical' },
  { title:'Nipah virus — Kerala cluster under investigation', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'3 confirmed cases, 62 contacts monitored. CFR 40–75%. No approved vaccine.', date:'Jan 2025', sev:'critical' },
  { title:'Influenza A(H5N1) — Human cases, US dairy farms', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'H5N1 in cattle herds and farm workers. WHO monitoring for human-to-human transmission.', date:'Jan 2025', sev:'warning' },
  { title:'Dengue — Record 13M+ cases globally in 2024', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'South Asia, Southeast Asia, Latin America most affected. Climate change extending vector range.', date:'Jan 2025', sev:'warning' },
  { title:'Malaria — Artemisinin resistance expanding in Africa', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'Resistant P. falciparum confirmed in Rwanda, Uganda, Tanzania. WHO urges monitoring.', date:'Jan 2025', sev:'warning' },
  { title:'Polio — Wild poliovirus type 1, Pakistan & Afghanistan', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'WPV1 transmission ongoing. GPEI intensifying supplementary immunisation activities.', date:'Jan 2025', sev:'warning' },
  { title:'Tuberculosis — 8.2M new cases in 2024 (WHO report)', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'Highest case count since WHO monitoring began. India, Indonesia, China: 45% of global burden.', date:'Oct 2024', sev:'warning' },
  { title:'Yellow Fever — Vaccination campaigns, West Africa', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'Mass vaccination completed in Cameroon and Nigeria targeting 10M+ people.', date:'Jan 2025', sev:'positive' },
  { title:'Marburg virus — Outbreak contained in Rwanda 2024', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'Rwanda contained Marburg outbreak (66 cases, 15 deaths). Rapid response credited.', date:'Dec 2024', sev:'positive' },
  { title:'COVID-19 — XEC and KP.3.1.1 subvariant monitoring', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'WHO monitoring new Omicron subvariants. Severe disease burden reduced.', date:'Jan 2025', sev:'info' },
  { title:'Ebola — Enhanced preparedness, Central Africa', link:'https://www.who.int/emergencies/disease-outbreak-news', desc:'No active EVD outbreak. WHO maintaining surveillance infrastructure in DRC.', date:'Dec 2024', sev:'info' },
]
