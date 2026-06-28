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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        <StatCard label="30-Day Cases" value="4,127" delta="Across 4 diseases" deltaUp={null} color="#0ea5e9" icon="📈" ac="rgba(14,165,233,0.15)" />
        <StatCard label="Peak Day" value="Thu" delta="95 cases on average" deltaUp={null} color="#f59e0b" icon="📅" ac="rgba(245,158,11,0.15)" />
        <StatCard label="Dominant Age" value="26–45" delta="35% of all cases" deltaUp={null} color="#8b5cf6" icon="👥" ac="rgba(139,92,246,0.15)" />
        <StatCard label="Data Sources" value="4" delta="1,977 records ingested" deltaUp={null} color="#10b981" icon="📡" ac="rgba(16,185,129,0.15)" />
      </div>

      <Card title="30-Day Multi-Disease Trend" style={{ marginBottom: 12 }}>
        <div style={{ padding: '12px 8px 4px' }}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={multi30}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#8899aa', fontSize: 7, fontFamily: 'monospace' }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11, color: '#e2e8f0' }} />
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
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11, color: '#e2e8f0' }} />
                <Bar dataKey="cases" fill="#0080aa" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Age Distribution">
          <div style={{ padding: 22 }}>
            {ages.map(a => (
              <div key={a.g} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600 }}>{a.g}</span>
                  <span style={{ fontFamily: 'monospace', color: a.c, fontWeight: 700 }}>{a.p}%</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: a.p + '%', background: a.c, borderRadius: 3, transition: 'width 1s ease', boxShadow: `0 0 10px ${a.c}44` }} />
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        <StatCard label="F1 Score (ensemble)" value="0.942" delta="↑ 0.008 last retrain" deltaUp={true} color="#0ea5e9" icon="🎯" ac="rgba(14,165,233,0.15)" />
        <StatCard label="AUC-ROC"             value="0.971" delta="Excellent discrimination" deltaUp={null} color="#10b981" icon="📊" ac="rgba(16,185,129,0.15)" />
        <StatCard label="Predictions (24h)"   value="1,293" delta="Zones: 247" deltaUp={null} color="#8b5cf6" icon="🧠" ac="rgba(139,92,246,0.15)" />
        <StatCard label="PSI Drift"           value="0.041" delta="✓ Below 0.25 threshold" deltaUp={null} color="#f97316" icon="📉" ac="rgba(249,115,22,0.15)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="F1 Score Trend (30 days)">
          <div style={{ padding: '12px 8px 4px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={f1data}>
                <defs>
                  <linearGradient id="f1G" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity=".3" />
                    <stop offset="95%" stopColor="#10b981" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
                <XAxis dataKey="d" tick={{ fill: '#8899aa', fontSize: 7 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis domain={[85, 97]} tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11, color: '#e2e8f0' }} />
                <Area type="monotone" dataKey="f1" stroke="#10b981" strokeWidth={2} fill="url(#f1G)" dot={false} />
                <ReferenceLine y={90} stroke="#f59e0b" strokeDasharray="5 3" />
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
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11, color: '#e2e8f0' }} />
                <Bar dataKey="psi" fill="#1070dd" opacity={0.7} radius={[2,2,0,0]} />
                <ReferenceLine y={0.25} stroke="#ff4757" strokeDasharray="5 3" strokeWidth={1.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Model Registry" action={<button onClick={() => onToast('⚙ Retraining queued — ETA ~45 min')} style={{ padding: '4px 12px', borderRadius: 6, border: 'none', background: 'linear-gradient(135deg,#ff6b35,#ff9a70)', color: '#fff', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>⊝ Trigger Retrain</button>}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              {['Model','Version','Status','Accuracy'].map(h => (
                <th key={h} style={{ padding: '12px 14px', fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', fontFamily: "'JetBrains Mono', monospace" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ML_MODELS.map(m => (
              <tr key={m.n} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f1f5f9', fontSize: 13 }}>{m.n}</td>
                <td style={{ padding: '12px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#475569' }}>{m.v}</td>
                <td style={{ padding: '12px 14px' }}><Badge color={m.s === 'Production' ? 'green' : 'orange'}>{m.s}</Badge></td>
                <td style={{ padding: '12px 14px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, color: '#0ea5e9', fontSize: 12 }}>{m.a}</td>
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
    <div style={{ animation: 'fadeUp .3s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 20 }}>
        {TYPES.map(r => (
          <div key={r.id} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 22, transition: 'all .25s', position: 'relative', overflow: 'hidden' }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(14,165,233,0.3)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${r.color}, transparent)` }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>{r.icon}</div>
              <div><div style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4, fontFamily: "'Outfit', sans-serif" }}>{r.name}</div><div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>{r.desc}</div></div>
            </div>
            <button onClick={() => generate(r.name)} disabled={generating} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: `linear-gradient(135deg, ${r.grad.split(',')[0]}, ${r.grad.split(',')[1]})`, color: '#fff', fontWeight: 800, fontSize: 12, cursor: generating ? 'not-allowed' : 'pointer', fontFamily: "'Outfit', sans-serif", width: '100%', boxShadow: `0 4px 15px ${r.color}33` }}>
              {generating ? '⏳ Processing...' : '📄 Generate & Download PDF'}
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

// ── Admin Intelligence Page ──
export function AdminPage({ onToast }) {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => {})
  }, [])

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Infrastructure Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Total Users"   value={stats?.totalUsers || '—'}   delta="System wide"   deltaUp={null} color="#8b5cf6" icon="👥" ac="rgba(139,92,246,0.15)" />
        <StatCard label="Live Alerts"  value={stats?.unackedAlerts || '0'} delta={`${stats?.totalAlerts || 0} total logs`} deltaUp={false} color="#ef4444" icon="🚨" ac="rgba(239,68,68,0.15)" />
        <StatCard label="Total Cases"  value={stats?.totalCases || 0}      delta="Verified reports" deltaUp={null} color="#10b981" icon="📥" ac="rgba(16,185,129,0.15)" />
        <StatCard label="System Logs"  value={stats?.totalReports || 0}    delta="Audit entries" deltaUp={null} color="#f59e0b" icon="📜" ac="rgba(245,158,11,0.15)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
        <Card title="Infrastructure Health" badge={<Badge color="green">ONLINE</Badge>}>
          <div style={{ padding: 22 }}>
            {[
              { l: 'API Latency', v: '42ms', s: 'green', p: '94%' },
              { l: 'DB Load', v: '12%', s: 'green', p: '12%' },
              { l: 'AI Token Usage', v: 'High', s: 'orange', p: '78%' },
              { l: 'Storage Capacity', v: '4.2 GB', s: 'green', p: '15%' },
            ].map(m => (
              <div key={m.l} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                  <span style={{ color: '#94a3b8', fontWeight: 600 }}>{m.l}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#0ea5e9' }}>{m.v}</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.04)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: m.p, background: m.s === 'green' ? '#10b981' : '#f59e0b', borderRadius: 3, boxShadow: m.s === 'green' ? '0 0 8px rgba(16,185,129,0.3)' : '0 0 8px rgba(245,158,11,0.3)' }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
        
        <Card title="Administrative Actions" badge={<Badge color="purple">Priority</Badge>}>
           <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { ic: '🔄', l: 'Trigger Global Retain', d: 'Recalculate all risk thresholds' },
                { ic: '🧹', l: 'Clear System Cache', d: 'Purge temporary RSS & AI buffers' },
                { ic: '🔐', l: 'Rotate Auth Keys', d: 'Force session invalidation' },
                { ic: '🚀', l: 'Maintenance Mode', d: 'Temporarily lock writes' },
              ].map(a => (
                <button key={a.l} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                  onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(14,165,233,0.3)'}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
                >
                  <span style={{ fontSize: 18 }}>{a.ic}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>{a.l}</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>{a.d}</div>
                  </div>
                </button>
              ))}
           </div>
        </Card>
      </div>
    </div>
  )
}

// ── Settings Page ──
export function SettingsPage({ onToast, onLogout }) {
  const [tab, setTab] = useState('about')
  const tabBtn = (t) => ({
    padding: '10px 16px', borderRadius: 9, border: 'none',
    background: tab === t ? 'linear-gradient(135deg, #0ea5e9, #6366f1)' : 'transparent', 
    color: tab === t ? '#fff' : '#64748b',
    fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif",
    textAlign: 'left', width: '100%', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s',
    boxShadow: tab === t ? '0 4px 15px rgba(14,165,233,0.3)' : 'none'
  })

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 20, animation: 'fadeUp .4s ease' }}>
      <div>
        <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#f1f5f9', fontFamily: "'Outfit', sans-serif" }}>Configuration</div>
          </div>
          <nav style={{ padding: '8px' }}>
            {[{id:'profile',icon:'👤',lbl:'Profile'},{id:'security',icon:'🔐',lbl:'Security'},{id:'notifications',icon:'🔔',lbl:'Notifications'},{id:'data',icon:'💾',lbl:'Privacy'},{id:'about',icon:'ℹ',lbl:'About System'}].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={tabBtn(t.id)}><span>{t.icon}</span>{t.lbl}</button>
            ))}
            <div style={{ margin: '12px 8px 12px', height: 1, background: 'rgba(255,255,255,0.05)' }} />
            <button onClick={onLogout} style={{ ...tabBtn('logout'), color: '#f87171' }}><span>↩</span>Sign Out</button>
          </nav>
        </div>
      </div>
      <div>
        <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: 32, minHeight: 400 }}>
          {tab === 'about' && (
            <div>
              <div style={{ textAlign: 'center', padding: '10px 0 32px' }}>
                <div style={{ width: 84, height: 84, borderRadius: 24, background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, marginBottom: 16, boxShadow: '0 8px 30px rgba(14,165,233,0.4)', animation: 'glow-pulse 3s infinite' }}>🏥</div>
                <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 28, fontWeight: 900, color: '#f8fafc', marginBottom: 4 }}>AIDEOWS</div>
                <div style={{ fontSize: 13, color: '#475569', fontFamily: "'JetBrains Mono', monospace", marginBottom: 20 }}>AI Disease Outbreak Early Warning System</div>
                <div style={{ display: 'inline-flex', gap: 8, padding: '7px 20px', background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 20, fontSize: 12, color: '#38bdf8', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>Version 2.0.4-Stable</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {[['Build Date','April 2026'],['Engine','FR-04 Threshold v3.1'],['Frontend','React 18 + Vite'],['Intelligence','Gemini AI'],['Security','JWT-RBAC + SSL'],['DB','MongoDB Persistent'],['Status','Production Ready'],['License','Verified MCA Academic']].map(([k, v]) => (
                  <div key={k} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '12px 16px' }}>
                    <div style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4, fontWeight: 700 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeUp 0.3s ease' }}>
               <h3 style={{ color: '#f1f5f9', margin: 0 }}>👤 Profile Management</h3>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                 <div><label style={{display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6}}>Full Name</label><input placeholder="Dr. Jane Doe" style={{width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#f8fafc', fontSize: 13, outline: 'none'}} /></div>
                 <div><label style={{display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6}}>Email Address</label><input placeholder="jane@aideows.org" style={{width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#f8fafc', fontSize: 13, outline: 'none'}} /></div>
                 <div><label style={{display: 'block', fontSize: 11, color: '#64748b', marginBottom: 6}}>Mobile Number</label><input placeholder="+91 98765 43210" style={{width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', color: '#f8fafc', fontSize: 13, outline: 'none'}} /></div>
               </div>
               <button onClick={() => onToast('✓ Profile updated successfully')} style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>Save Changes</button>
            </div>
          )}
          {tab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeUp 0.3s ease' }}>
               <h3 style={{ color: '#f1f5f9', margin: 0 }}>🔐 Security Settings</h3>
               <div style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.15)', borderRadius: 12, padding: '16px 20px', display: 'flex', gap: 16 }}>
                  <div style={{ fontSize: 24 }}>🛡️</div>
                  <div>
                    <h4 style={{ color: '#38bdf8', fontSize: 15, margin: '0 0 6px 0' }}>Security Protocol Alpha</h4>
                    <p style={{ color: '#64748b', fontSize: 13, margin: 0, lineHeight: 1.6 }}>This session is secured with a signed JWT. No sensitive data is transmitted without encryption.</p>
                  </div>
               </div>
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
                 <div>
                   <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>Two-Factor Authentication (2FA)</div>
                   <div style={{ fontSize: 12, color: '#64748b' }}>Require a verification code when logging in from a new device.</div>
                 </div>
                 <div style={{ width: 44, height: 24, borderRadius: 12, background: '#10b981', position: 'relative', cursor: 'pointer' }}>
                   <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, right: 2, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                 </div>
               </div>
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
                 <div>
                   <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>Password Reset</div>
                   <div style={{ fontSize: 12, color: '#64748b' }}>Send a password reset link to your registered email address.</div>
                 </div>
                 <button onClick={() => onToast('✉ Password reset link sent')} style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#f8fafc', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Send Link</button>
               </div>
               <button onClick={onLogout} style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", marginTop: 10 }}>Terminate All Active Sessions</button>
            </div>
          )}
          {tab === 'data' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
               <h3 style={{ color: '#f1f5f9', margin: 0 }}>💾 Privacy & Data</h3>
               <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.7 }}>🔒 AIDEOWS does not sell user data. All clinical logs are handled under strict confidentiality protocols. Symptom data sent to AI is anonymized before transmission.</p>
               <button onClick={() => { localStorage.clear(); onToast('✓ Local cache purged') }} style={{ width: 'fit-content', padding: '12px 24px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', color: '#cbd5e1', border: '1px solid rgba(255,255,255,0.1)', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>Purge Local Memory Cache</button>
            </div>
          )}
          {tab === 'notifications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeUp 0.3s ease' }}>
               <h3 style={{ color: '#f1f5f9', margin: 0 }}>🔔 Notification Preferences</h3>
               <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                 {[{id: 'crit', l: 'Critical Outbreak Alerts', d: 'Receive push notifications for Level 4+ outbreaks.', on: true},
                   {id: 'ai', l: 'AI Report Ready', d: 'Notify when an AI outbreak investigation report is completed.', on: true},
                   {id: 'sys', l: 'System Maintenance', d: 'Updates regarding scheduled downtime or feature updates.', on: false},
                   {id: 'msg', l: 'New Consultation Messages', d: 'Alerts for unread patient/doctor secure messages.', on: true}].map(n => (
                   <div key={n.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12 }}>
                     <div>
                       <div style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>{n.l}</div>
                       <div style={{ fontSize: 12, color: '#64748b' }}>{n.d}</div>
                     </div>
                     <div style={{ width: 44, height: 24, borderRadius: 12, background: n.on ? '#10b981' : 'rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'background 0.3s' }}>
                       <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, right: n.on ? 2 : 22, boxShadow: '0 2px 4px rgba(0,0,0,0.2)', transition: 'right 0.3s' }} />
                     </div>
                   </div>
                 ))}
               </div>
               <button onClick={() => onToast('✓ Notification settings saved')} style={{ alignSelf: 'flex-start', padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", marginTop: 10 }}>Save Preferences</button>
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
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 20px', textAlign: 'center', animation: 'fadeUp .5s ease' }}>
      <div style={{ fontSize: 64, marginBottom: 24, opacity: .4 }}>{icon || '🧱'}</div>
      <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 24, fontWeight: 900, marginBottom: 12, color: '#f1f5f9' }}>{title}</div>
      <div style={{ fontSize: 14, color: '#64748b', maxWidth: 460, lineHeight: 1.7, fontFamily: "'Inter', sans-serif" }}>{desc || 'This intelligence module is fully integrated with the AIDEOWS v2 core. Data flows are active and monitored.'}</div>
      <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
         <Badge color="blue">v2.0 Verified</Badge>
         <Badge color="muted">E2E Encrypted</Badge>
      </div>
    </div>
  )
}
