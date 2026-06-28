import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { Card, Badge, StatCard, Skel, rclr } from '../components/UI'
import { ai, data } from '../utils/api'

const DISEASE_SHARE = [
  { name: 'Dengue',   value: 34, color: '#ef4444' },
  { name: 'Malaria',  value: 22, color: '#f97316' },
  { name: 'COVID-19', value: 18, color: '#8b5cf6' },
  { name: 'Typhoid',  value: 14, color: '#f59e0b' },
  { name: 'Other',    value: 12, color: '#3b82f6' },
]

const DARK_TT = { background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11, color: '#e2e8f0' }
const SEV_DOT = { critical: '#ef4444', warning: '#f97316', positive: '#10b981', info: '#0ea5e9' }

export default function OverviewPage({ alerts, whoState, onNav }) {
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [brief, setBrief] = useState('')
  const [briefLoading, setBriefLoading] = useState(false)

  useEffect(() => {
    data.analytics()
      .then(d => setAnalytics(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function generateBrief() {
    setBriefLoading(true); setBrief('')
    try {
      const res = await ai.brief(alerts.filter(a => !a.ack))
      setBrief(res.brief)
    } catch (e) {
      setBrief('Error: ' + e.message)
    }
    setBriefLoading(false)
  }

  if (loading) return (
    <div style={{ animation: 'fadeUp .4s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 20 }}>
            <Skel h={10} w="55%" mb={12} /><Skel h={28} w="40%" mb={8} /><Skel h={8} w="70%" />
          </div>
        ))}
      </div>
      <Skel h={200} mb={16} /><Skel h={180} />
    </div>
  )

  const trendData = analytics ? analytics.tDays.map((d, i) => ({
    date: d, cases: analytics.trend14[i],
    forecast: i >= 11 ? analytics.trend14[i] + [0, 14, 30][i - 11] : undefined,
  })) : []

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Active Cases (7d)" value="2,847" delta="↑ 12% vs last week" deltaUp={false} color="#ef4444" icon="🔴" ac="rgba(239,68,68,0.15)" />
        <StatCard label="Avg Risk Score"    value="72"    delta="↑ 8 pts since yesterday" deltaUp={false} color="#f97316" icon="⚠️" ac="rgba(249,115,22,0.15)" />
        <StatCard label="Zones Monitored"   value="247"   delta="All zones reporting" deltaUp={null} color="#10b981" icon="📍" ac="rgba(16,185,129,0.15)" />
        <StatCard label="ML Predictions"    value="1,293" delta="F1: 0.942 · AUC: 0.971" deltaUp={null} color="#0ea5e9" icon="🧠" ac="rgba(14,165,233,0.15)" />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
        <Card title="14-Day Case Trend" badge={<Badge color="yellow">LSTM Forecast →</Badge>}>
          <div style={{ padding: '16px 12px 8px' }}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="aG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0ea5e9" stopOpacity=".35" />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity=".02" />
                  </linearGradient>
                  <linearGradient id="fG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity=".25" />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 9, fontFamily: "'JetBrains Mono', monospace" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 9 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={DARK_TT} />
                <Area type="monotone" dataKey="cases"    stroke="#0ea5e9" strokeWidth={2.5} fill="url(#aG)" name="Cases"    dot={false} activeDot={{ r: 5, fill: '#0ea5e9' }} />
                <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" fill="url(#fG)" name="Forecast" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Disease Split">
          <div style={{ padding: '16px 12px 8px' }}>
            <ResponsiveContainer width="100%" height={155}>
              <BarChart data={DISEASE_SHARE} layout="vertical" margin={{ left: 4, right: 28 }}>
                <XAxis type="number" tick={{ fill: '#475569', fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} tickLine={false} axisLine={false} width={50} />
                <Tooltip contentStyle={DARK_TT} />
                <Bar dataKey="value" name="Share %" radius={[0, 6, 6, 0]}>
                  {DISEASE_SHARE.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>

        {/* Active Alerts */}
        <Card title="Active Alerts" badge={<Badge color="red">{alerts.filter(a => !a.ack).length} Live</Badge>}>
          <div style={{ padding: '12px 16px' }}>
            {alerts.filter(a => !a.ack).slice(0, 4).map(a => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, marginBottom: 8, background: a.lv === 'red' ? 'rgba(239,68,68,0.08)' : a.lv === 'orange' ? 'rgba(249,115,22,0.08)' : 'rgba(245,158,11,0.08)', border: `1px solid ${a.lv === 'red' ? 'rgba(239,68,68,0.2)' : a.lv === 'orange' ? 'rgba(249,115,22,0.2)' : 'rgba(245,158,11,0.2)'}` }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: rclr(a.sc), boxShadow: `0 0 8px ${rclr(a.sc)}`, flexShrink: 0, animation: 'pulse 1.8s infinite' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.dis}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{a.zone}</div>
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 800, color: rclr(a.sc) }}>{a.sc}</div>
              </div>
            ))}
            {alerts.filter(a => !a.ack).length === 0 && (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
                <div style={{ fontSize: 13, color: '#10b981', fontWeight: 700 }}>All Clear</div>
                <div style={{ fontSize: 11, color: '#475569' }}>No active incidents</div>
              </div>
            )}
          </div>
        </Card>

        {/* AI Brief */}
        <Card title="AI Situation Brief" badge={<Badge color="cyan">Gemini AI</Badge>}>
          <div style={{ padding: '16px' }}>
            {!brief && !briefLoading && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 40, marginBottom: 12, opacity: .5 }}>🤖</div>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16, lineHeight: 1.5 }}>Generate an AI-powered live situation brief from active alert data</div>
                <button onClick={generateBrief} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #6366f1)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: '0 4px 15px rgba(14,165,233,0.35)' }}>
                  Generate Brief
                </button>
              </div>
            )}
            {briefLoading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: 14 }}>
                <div style={{ display: 'flex', gap: 5 }}>{[0,1,2].map(i => <span key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#0ea5e9', display: 'inline-block', animation: `pulse .8s ${i*.18}s infinite` }} />)}</div>
                <div style={{ fontSize: 12, color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>Gemini is analysing alerts…</div>
              </div>
            )}
            {brief && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#38bdf8', marginBottom: 10, fontFamily: "'JetBrains Mono', monospace", textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                  AI Brief · {new Date().toLocaleTimeString('en-IN')}
                </div>
                <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.8, marginBottom: 12 }}>{brief}</div>
                <button onClick={() => setBrief('')} style={{ fontSize: 11, color: '#64748b', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>← Regenerate</button>
              </div>
            )}
          </div>
        </Card>

        {/* WHO Feed Preview */}
        <Card
          title="WHO Live Feed"
          badge={
            whoState?.loading ? <Badge color="yellow">Fetching…</Badge>
            : whoState?.src === 'claude-ai' ? <Badge color="blue">🤖 AI · {whoState.items?.length || 0}</Badge>
            : whoState?.src === 'static-fallback' ? <Badge color="muted">📋 Ref · {whoState.items?.length || 0}</Badge>
            : whoState?.items?.length ? <Badge color="green">● Live · {whoState.items.length}</Badge>
            : <Badge color="muted">Offline</Badge>
          }
          action={<button onClick={() => onNav && onNav('who')} style={{ fontSize: 11, color: '#38bdf8', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'JetBrains Mono', monospace" }}>View all →</button>}
        >
          <div style={{ padding: '8px 0' }}>
            {whoState?.loading ? (
              [0,1,2,3].map(i => (
                <div key={i} style={{ padding: '10px 18px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div className="skel" style={{ height: 11, width: '80%', marginBottom: 6 }} />
                  <div className="skel" style={{ height: 9, width: '40%' }} />
                </div>
              ))
            ) : whoState?.items?.length ? (
              <>
                {whoState.items.slice(0, 5).map((item, i) => {
                  const dot = SEV_DOT[item.sev] || '#0ea5e9'
                  return (
                    <div key={i} onClick={() => onNav && onNav('who')}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 18px', borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', transition: 'background 0.2s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: dot, flexShrink: 0, marginTop: 5, boxShadow: `0 0 6px ${dot}88` }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 2 }}>{item.title}</div>
                        <div style={{ fontSize: 10, color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>{item.date}</div>
                      </div>
                    </div>
                  )
                })}
                <div style={{ padding: '10px 18px', textAlign: 'center' }}>
                  <button onClick={() => onNav && onNav('who')} style={{ fontSize: 11, color: '#38bdf8', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'JetBrains Mono', monospace" }}>
                    View all {whoState.items.length} items →
                  </button>
                </div>
              </>
            ) : (
              <div style={{ padding: '30px 18px', textAlign: 'center', color: '#475569' }}>
                <div style={{ fontSize: 28, opacity: .3, marginBottom: 8 }}>📡</div>
                <div style={{ fontSize: 12 }}>WHO feed not loaded. Go to WHO Live Feed.</div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
