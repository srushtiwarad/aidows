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
import PatientPortalPage from './pages/PatientPortalPage'
import SymptomCheckerPage from './pages/SymptomCheckerPage'
import MedicineLookupPage from './pages/MedicineLookupPage'
import OutbreakMapPage from './pages/OutbreakMapPage'
import VaccinationPage from './pages/VaccinationPage'
import OutbreakInvestigationPage from './pages/OutbreakInvestigationPage'
import AuditLogPage from './pages/AuditLogPage'
import AdminUserPage from './pages/AdminUserPage'
import { Toast } from './components/UI'
import { alerts as alertsApi } from './utils/api'

const PAGE_TITLES = {
  overview: 'Dashboard Overview', alerts: 'Outbreak Alerts', map: 'Outbreak Map',
  analytics: 'Analytics & Trends', symptom: 'Symptom Checker', medicine: 'Medicine Lookup',
  doctor: 'Case Reporter', diseases: 'Disease Library', countries: 'Global Disease Burden',
  chatbot: 'AI Assistant', ml: 'ML Predictions', reports: 'Reports & Export',
  admin: 'Admin Statistics', users: 'User Management', audit: 'System Audit Logs',
  patient: 'Patient Portal', vaccination: 'Vaccination Tracker',
  outbreak: 'Outbreak Investigation', settings: 'System Settings', who: 'WHO Live Feed',
}
const PAGE_SUB = {
  overview: 'Real-time outbreak surveillance · India focus',
  alerts: 'Active outbreak alerts with risk scores',
  map: 'Geographic outbreak distribution',
  analytics: 'Multi-disease trends · Age distribution · Weekly patterns',
  symptom: 'AI-powered differential diagnosis engine',
  medicine: 'Clinical pharmacology reference with Gemini AI',
  doctor: 'Structured case intake with threshold engine',
  diseases: '12 tracked diseases · ICD-11 codes · Radar profiles',
  countries: 'Global DALYs · Case burden · Vaccination coverage',
  chatbot: 'Gemini AI clinical decision support',
  ml: 'Random Forest · XGBoost · LSTM · Ensemble Meta',
  reports: 'PDF export · Outbreak summaries · ML reports',
  admin: 'Infrastructure health · Alert stats · System totals',
  users: 'Directory of all healthcare staff and patients',
  audit: 'Security history · Event tracking · System integrity',
  patient: 'Personal health history · Vitals · Vaccine schedule',
  vaccination: 'Coverage tracking · Cold chain · State-level data',
  outbreak: 'Contact tracing · R0 analysis · Cluster investigation',
  settings: 'Profile · Security · Notifications · Privacy',
  who: 'Live WHO Disease Outbreak News feed',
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
    <div style={{ position: 'fixed', inset: 0, background: '#080e1a', backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(14,165,233,0.12) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(139,92,246,0.1) 0%, transparent 50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, boxShadow: '0 0 40px rgba(14,165,233,0.5)', animation: 'glow-pulse 2s ease infinite' }}>🏥</div>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, background: 'linear-gradient(135deg, #f8fafc, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AIDEOWS v2</div>
      <div style={{ width: 240, height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: 'linear-gradient(90deg, #0ea5e9, #8b5cf6)', borderRadius: 3, animation: 'loadFill 2.2s ease forwards' }} />
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#475569', letterSpacing: '2px' }}>INITIALIZING SURVEILLANCE...</div>
    </div>
  )

  if (!user) return <LoginPage />

  const p = { alerts, onAck: ackAlert, onToast: showToast, whoState, onNav: navTo }

  const PAGE_MAP = {
    overview: <OverviewPage {...p} />,
    alerts: <AlertsPage alerts={alerts} onAck={ackAlert} onToast={showToast} />,
    chatbot: <ChatbotPage />,
    doctor: <DoctorPage onToast={showToast} onAddAlert={addAlert} />,
    diseases: <DiseasesPage />,
    countries: <CountriesPage />,
    analytics: <AnalyticsPage />,
    ml: <MLPage onToast={showToast} />,
    reports: <ReportsPage alerts={alerts} onToast={showToast} />,
    admin: <AdminPage onToast={showToast} />,
    users: <AdminUserPage onToast={showToast} />,
    audit: <AuditLogPage onToast={showToast} />,
    settings: <SettingsPage onToast={showToast} onLogout={logout} />,
    who: <WHOFeedPage whoState={whoState} onRefresh={refreshWHO} onToast={showToast} />,
    map: <OutbreakMapPage onToast={showToast} />,
    symptom: <SymptomCheckerPage onToast={showToast} />,
    medicine: <MedicineLookupPage onToast={showToast} />,
    patient: <PatientPortalPage onToast={showToast} />,
    vaccination: <VaccinationPage onToast={showToast} />,
    outbreak: <OutbreakInvestigationPage onToast={showToast} />,
  }

  return (
    <Layout page={page} onNav={navTo} unacked={unacked}>
      <div style={{ animation: 'fadeUp .4s cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {/* Page header */}
        <div style={{ marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 30, fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.5px', marginBottom: 6 }}>
            {(PAGE_TITLES[page] || '').split(' ').map((w, i, arr) =>
              i === arr.length - 1
                ? <span key={i} style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{w}</span>
                : <span key={i} style={{ color: '#f1f5f9' }}>{w} </span>
            )}
          </div>
          <div style={{ fontSize: 13, color: '#475569', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0ea5e9', display: 'inline-block', animation: 'pulse 2s infinite' }}></span>
            {PAGE_SUB[page]}
          </div>
        </div>
        {PAGE_MAP[page] || <PlaceholderPage title={PAGE_TITLES[page]} icon="📋" />}
      </div>
      {/* Floating AI Chat Button */}
      <button onClick={() => navTo('chatbot')} title="Open AI Assistant"
        style={{ position: 'fixed', bottom: 24, right: 24, width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)', border: 'none', cursor: 'pointer', fontSize: 22, boxShadow: '0 8px 25px rgba(14,165,233,0.4)', transition: 'all .25s', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.15)'; e.currentTarget.style.boxShadow = '0 12px 35px rgba(14,165,233,0.6)' }}
        onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(14,165,233,0.4)' }}
      >🤖</button>
      <Toast msg={toast.msg} visible={toast.visible} />
    </Layout>
  )
}

const STATIC_FALLBACK = [
  { title: 'Mpox (clade Ib) — DR Congo and affected countries', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'WHO monitoring mpox clade Ib. 67,000+ cases and 1,200+ deaths reported since 2023.', date: 'Jan 2025', sev: 'critical' },
  { title: 'Cholera — Global situation update 2025', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'Active cholera outbreaks in 40+ countries. Highest burden: Sudan, Ethiopia, Nigeria, Yemen.', date: 'Jan 2025', sev: 'critical' },
  { title: 'Nipah virus — Kerala cluster under investigation', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: '3 confirmed cases, 62 contacts monitored. CFR 40–75%. No approved vaccine.', date: 'Jan 2025', sev: 'critical' },
  { title: 'Influenza A(H5N1) — Human cases, US dairy farms', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'H5N1 in cattle herds and farm workers. WHO monitoring for human-to-human transmission.', date: 'Jan 2025', sev: 'warning' },
  { title: 'Dengue — Record 13M+ cases globally in 2024', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'South Asia, Southeast Asia, Latin America most affected. Climate change extending vector range.', date: 'Jan 2025', sev: 'warning' },
  { title: 'Malaria — Artemisinin resistance expanding in Africa', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'Resistant P. falciparum confirmed in Rwanda, Uganda, Tanzania. WHO urges monitoring.', date: 'Jan 2025', sev: 'warning' },
  { title: 'Polio — Wild poliovirus type 1, Pakistan & Afghanistan', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'WPV1 transmission ongoing. GPEI intensifying supplementary immunisation activities.', date: 'Jan 2025', sev: 'warning' },
  { title: 'Tuberculosis — 8.2M new cases in 2024 (WHO report)', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'Highest case count since WHO monitoring began. India, Indonesia, China: 45% of global burden.', date: 'Oct 2024', sev: 'warning' },
  { title: 'Yellow Fever — Vaccination campaigns, West Africa', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'Mass vaccination completed in Cameroon and Nigeria targeting 10M+ people.', date: 'Jan 2025', sev: 'positive' },
  { title: 'Marburg virus — Outbreak contained in Rwanda 2024', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'Rwanda contained Marburg outbreak (66 cases, 15 deaths). Rapid response credited.', date: 'Dec 2024', sev: 'positive' },
  { title: 'COVID-19 — XEC and KP.3.1.1 subvariant monitoring', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'WHO monitoring new Omicron subvariants. Severe disease burden reduced.', date: 'Jan 2025', sev: 'info' },
  { title: 'Ebola — Enhanced preparedness, Central Africa', link: 'https://www.who.int/emergencies/disease-outbreak-news', desc: 'No active EVD outbreak. WHO maintaining surveillance infrastructure in DRC.', date: 'Dec 2024', sev: 'info' },
]
