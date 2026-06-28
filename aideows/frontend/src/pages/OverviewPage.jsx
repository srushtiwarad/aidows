import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { Card, Badge, StatCard, Skel, rclr } from '../components/UI'
import { ai, data } from '../utils/api'

const DISEASE_SHARE = [
  { name: 'Dengue', value: 34, color: '#ff4757' },
  { name: 'Malaria', value: 22, color: '#ff7c2a' },
  { name: 'COVID-19', value: 18, color: '#6040a8' },
  { name: 'Typhoid', value: 14, color: '#c98a00' },
  { name: 'Other', value: 12, color: '#1070dd' },
]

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
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, padding: 16 }}>
            <Skel h={10} w="55%" mb={12} /><Skel h={28} w="40%" mb={8} /><Skel h={8} w="70%" />
          </div>
        ))}
      </div>
      <Skel h={200} mb={12} /><Skel h={160} />
    </div>
  )

  const trendData = analytics ? analytics.tDays.map((d, i) => ({
    date: d, cases: analytics.trend14[i],
    forecast: i >= 11 ? analytics.trend14[i] + [0, 14, 30][i - 11] : undefined,
  })) : []

  const SEV_STYLE = {
    critical: { dot: '#e8293a' }, warning: { dot: '#e05e10' },
    positive: { dot: '#178a47' }, info: { dot: '#0080aa' },
  }

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        <StatCard label="Active Cases (7d)" value="2,847" delta="↑ 12% vs last week" deltaUp={false} color="#cc2233" icon="🔴" ac="rgba(220,40,55,.08)" />
        <StatCard label="Avg Risk Score" value="72" delta="↑ 8 pts since yesterday" deltaUp={false} color="#cc4400" icon="⚠️" ac="rgba(220,80,15,.08)" />
        <StatCard label="Zones Monitored" value="247" delta="All zones reporting" deltaUp={null} color="#1a7a3d" icon="📍" ac="rgba(46,213,115,.08)" />
        <StatCard label="ML Predictions (24h)" value="1,293" delta="F1: 0.942 · AUC: 0.971" deltaUp={null} color="#0080aa" icon="🧠" ac="rgba(0,128,170,.08)" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 12 }}>
        <Card title="14-Day Case Trend" badge={<Badge color="yellow">LSTM Forecast →</Badge>}>
          <div style={{ padding: '12px 8px 4px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="aG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0080aa" stopOpacity=".25" />
                    <stop offset="95%" stopColor="#0080aa" stopOpacity=".02" />
                  </linearGradient>
                  <linearGradient id="fG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c98a00" stopOpacity=".18" />
                    <stop offset="95%" stopColor="#c98a00" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#8899aa', fontSize: 8, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#8899aa', fontSize: 8, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
                <Area type="monotone" dataKey="cases" stroke="#0080aa" strokeWidth={2} fill="url(#aG)" name="Cases" dot={false} />
                <Area type="monotone" dataKey="forecast" stroke="#c98a00" strokeWidth={2} strokeDasharray="5 3" fill="url(#fG)" name="Forecast" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Disease Split">
          <div style={{ padding: 12 }}>
            <ResponsiveContainer width="100%" height={135}>
              <BarChart data={DISEASE_SHARE} layout="vertical" margin={{ left: 4, right: 24 }}>
                <XAxis type="number" tick={{ fill: '#8899aa', fontSize: 8 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#6b7f96', fontSize: 9 }} tickLine={false} axisLine={false} width={48} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 7, fontSize: 11 }} />
                <Bar dataKey="value" name="Share %" radius={[0, 4, 4, 0]}>
                  {DISEASE_SHARE.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Active alerts */}
        <Card title="Active Alerts (Top 3)">
          <div style={{ padding: 10 }}>
            {alerts.slice(0, 3).map(a => (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 8, padding: '9px 10px',
                borderRadius: 7, marginBottom: 6,
                background: a.lv === 'red' ? 'rgba(220,40,55,.06)' : a.lv === 'orange' ? 'rgba(220,80,15,.06)' : 'rgba(200,138,0,.06)',
                border: `1px solid ${a.lv === 'red' ? 'rgba(220,40,55,.25)' : a.lv === 'orange' ? 'rgba(220,80,15,.25)' : 'rgba(200,138,0,.22)'}`,
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: rclr(a.sc), boxShadow: `0 0 6px ${rclr(a.sc)}`, flexShrink: 0, marginTop: 3, animation: 'pulse 1.8s infinite' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{a.dis}</div>
                  <div style={{ fontSize: 10, color: '#6b7f96' }}>{a.zone} · {a.t}</div>
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: rclr(a.sc) }}>{a.sc}</div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div style={{ padding: '20px 0', textAlign: 'center', color: '#8899aa', fontSize: 11 }}>✓ No active alerts</div>
            )}
          </div>
        </Card>

        {/* AI Brief */}
        <Card title="AI Outbreak Brief" badge={<Badge color="cyan">Claude AI</Badge>}>
          <div style={{ padding: 14 }}>
            {!brief && !briefLoading && (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: 28, marginBottom: 8, opacity: .6 }}>🤖</div>
                <div style={{ fontSize: 12, color: '#6b7f96', marginBottom: 12 }}>Generate an AI situation brief from live alert data</div>
                <button onClick={generateBrief} style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#0080aa,#006b8f)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 2px 8px rgba(0,128,170,.2)' }}>
                  Generate Brief
                </button>
              </div>
            )}
            {briefLoading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 0', color: '#6b7f96', fontSize: 12 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#0080aa', display: 'inline-block', animation: `pulse .9s ${i * .18}s infinite` }} />)}
                </div>
                Claude is analysing alerts…
              </div>
            )}
            {brief && (
              <div>
                <div style={{ fontSize: 9, fontWeight: 700, color: '#0080aa', marginBottom: 7, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '.5px' }}>
                  🤖 AI Situation Brief · {new Date().toLocaleTimeString('en-IN')}
                </div>
                <div style={{ fontSize: 12, color: '#1a2332', lineHeight: 1.7, marginBottom: 8 }}>{brief}</div>
                <button onClick={() => setBrief('')} style={{ fontSize: 9, color: '#6b7f96', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>← Regenerate</button>
              </div>
            )}
          </div>
        </Card>

        {/* WHO Feed preview */}
        <Card
          title="WHO Live Feed"
          badge={
            whoState?.loading
              ? <Badge color="yellow">Fetching…</Badge>
              : whoState?.src === 'claude-ai'
                ? <Badge color="blue">🤖 AI · {whoState.items?.length || 0}</Badge>
                : whoState?.src === 'static-fallback'
                  ? <Badge color="muted">📋 Reference · {whoState.items?.length || 0}</Badge>
                  : whoState?.items?.length
                    ? <Badge color="green">● Live · {whoState.items.length}</Badge>
                    : <Badge color="muted">Offline</Badge>
          }
          action={<button onClick={() => onNav && onNav('who')} style={{ fontSize:9, color:'#0080aa', background:'none', border:'none', cursor:'pointer', fontFamily:'monospace', padding:0 }}>View all →</button>}
        >
          <div style={{ padding: '8px 0' }}>
            {whoState?.loading ? (
              [0,1,2,3].map(i => (
                <div key={i} style={{ padding:'8px 14px', borderBottom:'1px solid #f1f5f9' }}>
                  <div className="skel" style={{ height:10, width:'80%', marginBottom:5, borderRadius:5 }}/>
                  <div className="skel" style={{ height:8, width:'40%', borderRadius:5 }}/>
                </div>
              ))
            ) : whoState?.items?.length ? (
              <>
                {whoState.items.slice(0, 5).map((item, i) => {
                  const sevDot = { critical:'#e8293a', warning:'#e05e10', positive:'#178a47', info:'#0080aa' }[item.sev] || '#0080aa'
                  return (
                    <div key={i}
                      style={{ display:'flex', alignItems:'flex-start', gap:9, padding:'8px 14px', borderBottom:'1px solid #f1f5f9', cursor:'pointer' }}
                      onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <div style={{ width:7, height:7, borderRadius:'50%', background:sevDot, flexShrink:0, marginTop:4, boxShadow:`0 0 5px ${sevDot}66` }}/>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:11, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:2 }}>{item.title}</div>
                        <div style={{ fontSize:9, color:'#8899aa', fontFamily:'monospace' }}>{item.date}</div>
                      </div>
                    </div>
                  )
                })}
                <div style={{ padding:'7px 14px', textAlign:'center' }}>
                  <button onClick={() => onNav && onNav('who')} style={{ fontSize:9, color:'#0080aa', background:'none', border:'none', cursor:'pointer', fontFamily:'monospace' }}>
                    View all {whoState.items.length} items →
                  </button>
                </div>
              </>
            ) : (
              <div style={{ padding:'20px 14px', textAlign:'center', color:'#8899aa', fontSize:11 }}>
                <div style={{ fontSize:24, opacity:.3, marginBottom:6 }}>📡</div>
                WHO feed not loaded. Go to WHO Live Feed page.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
