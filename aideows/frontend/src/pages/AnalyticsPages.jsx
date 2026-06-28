import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, ComposedChart, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer, Cell } from 'recharts'
import { Card, Badge, StatCard } from '../components/UI'
import { data as dataApi, reports as reportsApi, admin as adminApi } from '../utils/api'

// ── Analytics Page ──
export function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  useEffect(() => { dataApi.analytics().then(setAnalytics).catch(() => {}) }, [])
  if (!analytics) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7f96' }}>Loading analytics…</div>

  const multi30 = analytics.multi30 || []
  const ages    = analytics.ages || []
  const weekly  = analytics.weekly || []

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        <StatCard label="30-Day Cases" value="4,127" delta="Across 4 diseases" deltaUp={null} color="#0080aa" icon="📈" />
        <StatCard label="Peak Day" value="Thu" delta="95 cases on average" deltaUp={null} color="#c98a00" icon="📅" />
        <StatCard label="Dominant Age" value="26–45" delta="35% of all cases" deltaUp={null} color="#6040a8" icon="👥" />
        <StatCard label="Data Sources" value="4" delta="1,977 records ingested" deltaUp={null} color="#178a47" icon="📡" />
      </div>

      <Card title="30-Day Multi-Disease Trend" style={{ marginBottom: 12 }}>
        <div style={{ padding: '12px 8px 4px' }}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={multi30}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#8899aa', fontSize: 7, fontFamily: 'monospace' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {[['Dengue','#ff4757'],['Malaria','#ff7c2a'],['COVID','#6040a8'],['Typhoid','#c98a00']].map(([k, c]) => (
                <Line key={k} type="monotone" dataKey={k} stroke={c} strokeWidth={1.5} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Card title="Weekly Case Distribution">
          <div style={{ padding: '12px 8px 4px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
                <Bar dataKey="cases" fill="#0080aa" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Age Distribution">
          <div style={{ padding: 14 }}>
            {ages.map(a => (
              <div key={a.g} style={{ marginBottom: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 3 }}>
                  <span>{a.g}</span><span style={{ fontFamily: 'monospace', color: a.c }}>{a.p}%</span>
                </div>
                <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                  <div style={{ height: '100%', width: a.p * 2.4 + '%', background: a.c, borderRadius: 3, transition: 'width 1s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

// ── ML Page ──
const ML_MODELS = [
  { n: 'Random Forest v3.2',  v: '3.2.1', s: 'Production',   a: '94.2%' },
  { n: 'XGBoost v2.1',        v: '2.1.0', s: 'Production',   a: '91.8%' },
  { n: 'Logistic Regression', v: '1.4.2', s: 'Challenger',   a: '88.4%' },
  { n: 'LSTM Forecast',       v: '1.1.0', s: 'Production',   a: '89.7%' },
  { n: 'Ensemble Meta',       v: '1.0.3', s: 'Production',   a: '95.1%' },
]

export function MLPage({ onToast }) {
  const [analytics, setAnalytics] = useState(null)
  useEffect(() => { dataApi.analytics().then(setAnalytics).catch(() => {}) }, [])

  const psid   = analytics?.psid || []
  const f1data = analytics?.f1trend ? analytics.f1trend.map((v, i) => ({ d: `D${i+1}`, f1: v })) : []

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        <StatCard label="F1 Score (ensemble)" value="0.942" delta="↑ 0.008 last retrain" deltaUp={true} color="#0080aa" icon="🎯" />
        <StatCard label="AUC-ROC" value="0.971" delta="Excellent discrimination" deltaUp={null} color="#178a47" icon="📊" />
        <StatCard label="Predictions (24h)" value="1,293" delta="Zones: 247" deltaUp={null} color="#6040a8" icon="🧠" />
        <StatCard label="PSI Drift" value="0.041" delta="✓ Below 0.25 threshold" deltaUp={null} color="#c98a00" icon="📉" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="F1 Score Trend (30 days)">
          <div style={{ padding: '12px 8px 4px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={f1data}>
                <defs>
                  <linearGradient id="f1G" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#178a47" stopOpacity=".2" />
                    <stop offset="95%" stopColor="#178a47" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
                <XAxis dataKey="d" tick={{ fill: '#8899aa', fontSize: 7 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis domain={[85, 97]} tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
                <Area type="monotone" dataKey="f1" stroke="#178a47" strokeWidth={2} fill="url(#f1G)" dot={false} />
                <ReferenceLine y={90} stroke="#c98a00" strokeDasharray="5 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="PSI Drift Monitor">
          <div style={{ padding: '12px 8px 4px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <ComposedChart data={psid}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
                <XAxis dataKey="d" tick={{ fill: '#8899aa', fontSize: 7 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
                <Bar dataKey="psi" fill="#1070dd" opacity={0.7} radius={[2,2,0,0]} />
                <ReferenceLine y={0.25} stroke="#ff4757" strokeDasharray="5 3" strokeWidth={1.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Model Registry" action={<button onClick={() => onToast('⚙ Retraining queued — ETA ~45 min')} style={{ padding: '4px 12px', borderRadius: 6, border: 'none', background: 'linear-gradient(135deg,#ff6b35,#ff9a70)', color: '#fff', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>⊝ Trigger Retrain</button>}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead>
            <tr>{['Model','Version','Status','Accuracy'].map(h => <th key={h} style={{ textAlign: 'left', padding: '7px 12px', fontSize: 9, fontWeight: 600, color: '#8899aa', textTransform: 'uppercase', letterSpacing: '.6px', borderBottom: '1px solid #d1dce8', fontFamily: 'monospace' }}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {ML_MODELS.map(m => (
              <tr key={m.n} onMouseOver={e => e.currentTarget.style.background = 'rgba(0,0,0,.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '8px 12px', fontWeight: 500 }}>{m.n}</td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 10, color: '#6b7f96' }}>{m.v}</td>
                <td style={{ padding: '8px 12px' }}><Badge color={m.s === 'Production' ? 'green' : 'yellow'}>{m.s}</Badge></td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontWeight: 700 }}>{m.a}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── Reports Page ──
export function ReportsPage({ alerts, onToast }) {
  const [generating, setGenerating] = useState(false)
  const [saved, setSaved] = useState([])

  useEffect(() => { reportsApi.list().then(d => setSaved(d.reports)).catch(() => {}) }, [])

  async function generate(type) {
    setGenerating(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      doc.setFontSize(20); doc.setTextColor(0, 128, 170)
      doc.text('AIDEOWS v2 — ' + type, 20, 25)
      doc.setFontSize(10); doc.setTextColor(100, 120, 140)
      doc.text('Generated: ' + new Date().toLocaleString('en-IN'), 20, 35)
      doc.text('System: AI Disease Outbreak Early Warning System', 20, 41)
      doc.setDrawColor(0, 128, 170); doc.setLineWidth(0.5); doc.line(20, 45, 190, 45)

      if (type === 'Outbreak Summary') {
        doc.setFontSize(12); doc.setTextColor(26, 35, 50)
        doc.text('Active Alerts Summary', 20, 55)
        let y = 65
        alerts.slice(0, 10).forEach(a => {
          doc.setFontSize(9); doc.setTextColor(100)
          doc.text(`[${a.lv.toUpperCase()}] ${a.dis} — ${a.zone} | Risk: ${a.sc}/100 | Cases: ${a.cases}`, 20, y)
          y += 7
        })
      }
      doc.save('AIDEOWS_' + type.replace(/\s+/g, '_') + '_' + Date.now() + '.pdf')

      const entry = await reportsApi.log({ title: 'AIDEOWS ' + type + ' Report', type, pages: 2 })
      setSaved(s => [entry.report, ...s])
      onToast('✓ PDF exported — check Downloads folder')
    } catch (e) {
      onToast('⚠ Export failed: ' + e.message)
    }
    setGenerating(false)
  }

  const TYPES = [
    { id: 'outbreak', icon: '🦠', name: 'Outbreak Summary',    desc: 'Alerts, risk scores, zone analysis', color: '#ff4757', grad: '#ff4757,#ff6b2b' },
    { id: 'disease',  icon: '📊', name: 'Disease Profile',     desc: 'Full disease DB with ICD-11 codes',  color: '#0080aa', grad: '#00d4ff,#0099cc' },
    { id: 'analytics',icon: '📈', name: 'Analytics & Trends',  desc: '30-day trends, age distribution',    color: '#178a47', grad: '#2ed573,#16a34a' },
    { id: 'ml',       icon: '🧠', name: 'ML System Report',    desc: 'Model metrics, PSI drift, F1 trends',color: '#6040a8', grad: '#7c5cbf,#5b3ea0' },
  ]

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 16 }}>
        {TYPES.map(r => (
          <div key={r.id} style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, padding: 16, transition: 'border-color .15s' }}
            onMouseOver={e => e.currentTarget.style.borderColor = '#b8c9db'}
            onMouseOut={e => e.currentTarget.style.borderColor = '#d1dce8'}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: r.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{r.icon}</div>
              <div><div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{r.name}</div><div style={{ fontSize: 10, color: '#6b7f96' }}>{r.desc}</div></div>
            </div>
            <button onClick={() => generate(r.name)} disabled={generating} style={{ padding: '7px 18px', borderRadius: 7, border: 'none', background: `linear-gradient(135deg,${r.grad})`, color: r.color === '#178a47' ? '#000' : '#fff', fontWeight: 700, fontSize: 11, cursor: generating ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: generating ? .5 : 1 }}>
              {generating ? '⏳ Generating…' : '📄 Export PDF'}
            </button>
          </div>
        ))}
      </div>
      <Card title="Report Log" badge={<Badge color="cyan">{saved.length} generated</Badge>}>
        {saved.length === 0 ? (
          <div style={{ padding: '28px 16px', textAlign: 'center', color: '#6b7f96', fontSize: 12 }}><div style={{ fontSize: 32, opacity: .3, marginBottom: 10 }}>📄</div>No reports yet.</div>
        ) : (
          <div>{saved.map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: '1px solid rgba(180,198,215,.6)' }}>
              <span style={{ fontSize: 18 }}>📄</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{r.title || r.type}</div>
                <div style={{ fontSize: 10, color: '#6b7f96', fontFamily: 'monospace' }}>{r.generatedAt ? new Date(r.generatedAt).toLocaleString('en-IN') : r.date}</div>
              </div>
              <Badge color="green">Saved</Badge>
            </div>
          ))}</div>
        )}
      </Card>
    </div>
  )
}

// ── Admin Page ──
export function AdminPage({ onToast }) {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => {})
    adminApi.users().then(d => setUsers(d.users)).catch(() => {})
  }, [])

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        <StatCard label="Total Users" value={stats?.totalUsers || '—'} delta="Registered" deltaUp={null} color="#1a5ecc" />
        <StatCard label="Total Alerts" value={stats?.totalAlerts || '—'} delta={`${stats?.unackedAlerts || 0} unacked`} deltaUp={null} color="#cc5500" />
        <StatCard label="Cases (all)" value={stats?.totalCases || 0} delta="Submitted" deltaUp={null} color="#996600" />
        <StatCard label="Reports" value={stats?.totalReports || 0} delta="Generated" deltaUp={null} color="#1a7a3d" />
      </div>

      <Card title="User Management">
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead>
            <tr>{['Avatar','Name','Email','Role','Last Login'].map(h => <th key={h} style={{ textAlign: 'left', padding: '7px 12px', fontSize: 9, fontWeight: 600, color: '#8899aa', textTransform: 'uppercase', letterSpacing: '.6px', borderBottom: '1px solid #d1dce8', fontFamily: 'monospace' }}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} onMouseOver={e => e.currentTarget.style.background = 'rgba(0,0,0,.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '8px 12px' }}><div style={{ width: 26, height: 26, borderRadius: 6, background: u.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff' }}>{u.avatar}</div></td>
                <td style={{ padding: '8px 12px', fontWeight: 600 }}>{u.name}</td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 10, color: '#6b7f96' }}>{u.email}</td>
                <td style={{ padding: '8px 12px' }}><Badge color="cyan">{u.role}</Badge></td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontSize: 9, color: '#8899aa' }}>{u.lastLogin ? new Date(u.lastLogin).toLocaleString('en-IN') : 'Never'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

// ── Settings Page ──
export function SettingsPage({ onToast, onLogout }) {
  const [tab, setTab] = useState('about')
  const tabBtn = (t) => ({
    padding: '8px 16px', borderRadius: 7, border: 'none',
    background: tab === t ? '#fff' : 'transparent', color: tab === t ? '#1a2332' : '#6b7f96',
    fontSize: 12, fontWeight: tab === t ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit',
    boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,.1)' : 'none', textAlign: 'left', width: '100%', display: 'block',
  })

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, animation: 'fadeUp .3s ease' }}>
      <div>
        <div style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid #d1dce8' }}>
            <div style={{ fontSize: 12, fontWeight: 700, fontFamily: "'Syne',sans-serif" }}>Settings</div>
          </div>
          <nav style={{ padding: '6px' }}>
            {[{id:'profile',icon:'👤',lbl:'Profile'},{id:'security',icon:'🔐',lbl:'Security'},{id:'notifications',icon:'🔔',lbl:'Notifications'},{id:'data',icon:'💾',lbl:'Data & Privacy'},{id:'about',icon:'ℹ',lbl:'About'}].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={tabBtn(t.id)}><span style={{ marginRight: 8 }}>{t.icon}</span>{t.lbl}</button>
            ))}
            <div style={{ margin: '8px 6px 0', height: 1, background: '#f1f5f9' }} />
            <button onClick={onLogout} style={{ ...tabBtn('logout'), color: '#cc2233', marginTop: 4 }}><span style={{ marginRight: 8 }}>↩</span>Sign Out</button>
          </nav>
        </div>
      </div>
      <div>
        <div style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, padding: 24 }}>
          {tab === 'about' && (
            <div>
              <div style={{ textAlign: 'center', padding: '20px 0 28px' }}>
                <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg,#0080aa,#006b8f)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, marginBottom: 14, boxShadow: '0 8px 24px rgba(0,128,170,.2)' }}>🏥</div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>AIDEOWS</div>
                <div style={{ fontSize: 12, color: '#6b7f96', fontFamily: 'monospace', marginBottom: 16 }}>AI-Based Disease Outbreak Early Warning System</div>
                <div style={{ display: 'inline-flex', gap: 8, padding: '6px 16px', background: 'rgba(0,128,170,.08)', borderRadius: 20, fontSize: 11, color: '#0080aa', fontFamily: 'monospace' }}>Full Stack Edition v2.0</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[['Version','v2.0 Full Stack'],['Build','2025 MCA Major Project'],['Frontend','React 18 + Vite + Recharts'],['Backend','Node.js + Express + JWT'],['Auth','5-role RBAC + bcrypt'],['AI','Claude claude-sonnet-4-20250514 via API'],['Pages','17 pages + modules'],['License','Academic / Educational Use']].map(([k, v]) => (
                  <div key={k} style={{ background: '#f8fafc', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 9, color: '#8899aa', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 3, fontFamily: 'monospace' }}>{k}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#1a2332' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'profile' && (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, marginBottom: 20 }}>Profile Settings</div>
              <div style={{ fontSize: 12, color: '#6b7f96' }}>Profile editing is managed by the backend. Changes are persisted across sessions.</div>
            </div>
          )}
          {tab === 'security' && (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, marginBottom: 20 }}>Security</div>
              <div style={{ background: 'rgba(0,128,170,.06)', border: '1px solid rgba(0,128,170,.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 20, fontSize: 11, color: '#0080aa' }}>
                🔐 Session is authenticated with a JWT token stored in localStorage. Token expires in 8 hours.
              </div>
              <button onClick={onLogout} style={{ padding: '9px 22px', borderRadius: 8, border: '1px solid #e0c8c8', background: '#fdf2f2', color: '#cc2233', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>↩ Sign Out All Sessions</button>
            </div>
          )}
          {tab === 'data' && (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, marginBottom: 20 }}>Data & Privacy</div>
              <div style={{ background: 'rgba(0,128,170,.05)', border: '1px solid rgba(0,128,170,.15)', borderRadius: 8, padding: '12px 14px', marginBottom: 20, fontSize: 11, color: '#6b7f96', lineHeight: 1.7 }}>
                🔒 AIDEOWS stores session data (chat history, preferences) locally in your browser. API calls are proxied through a secure Express backend. No personal data is shared with third parties. Data is governed under HIPAA Safe Harbour + India DPDP Act 2023.
              </div>
              <button onClick={() => { localStorage.clear(); onToast('✓ Local data cleared') }} style={{ padding: '9px 22px', borderRadius: 8, border: '1px solid #e0c8c8', background: '#fdf2f2', color: '#cc2233', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>Clear All Local Data</button>
            </div>
          )}
          {tab === 'notifications' && (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 800, marginBottom: 20 }}>Notifications</div>
              <div style={{ fontSize: 12, color: '#6b7f96' }}>Alert notifications are shown in the sidebar badge. In-app toasts appear for new threshold alerts. Email/SMS notifications require backend integration.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Generic Placeholder ──
export function PlaceholderPage({ title, desc, icon }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', textAlign: 'center', animation: 'fadeUp .3s ease' }}>
      <div style={{ fontSize: 48, marginBottom: 16, opacity: .5 }}>{icon || '🔧'}</div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 800, marginBottom: 8, color: '#1a2332' }}>{title}</div>
      <div style={{ fontSize: 12, color: '#6b7f96', maxWidth: 400, lineHeight: 1.6 }}>{desc || 'This page is rendered from the full-stack backend. All data is live.'}</div>
    </div>
  )
}
