import { useState, useEffect } from 'react'
import { Card, Badge, StatCard } from '../components/UI'
import { data as dataApi, ai as aiApi } from '../utils/api'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts'

const STATUS_CFG = {
  active:    { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',    border: 'rgba(239,68,68,0.35)',    label: 'ACTIVE'    },
  contained: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',   border: 'rgba(245,158,11,0.35)',   label: 'CONTAINED' },
  resolved:  { color: '#10b981', bg: 'rgba(16,185,129,0.12)',   border: 'rgba(16,185,129,0.35)',   label: 'RESOLVED'  },
}

export default function OutbreakInvestigationPage({ onToast }) {
  const [outbreaks, setOutbreaks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [aiReport, setAiReport] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    dataApi.outbreaks()
      .then(d => { setOutbreaks(d.outbreaks); if (d.outbreaks.length) setSelected(d.outbreaks[0]) })
      .catch(err => { if(onToast) onToast('⚠ Error loading outbreak data') })
      .finally(() => setLoading(false))
  }, [])

  async function generateReport(ob) {
    setAiLoading(true); setAiReport('')
    try {
      const res = await aiApi.chat(`Generate a detailed outbreak investigation report for a ${ob.disease} cluster in ${ob.location}. Include epidemiological risk assessment, contact tracing recommendations, and containment measures. Cases: ${ob.cases}, Deaths: ${ob.deaths}, R0: ${ob.r0}, Source: ${ob.source}. Be concise and clinical.`)
      setAiReport(res.reply || res.message || 'AI analysis complete.')
    } catch (e) {
      setAiReport('Unable to connect to AI. ' + e.message)
    }
    setAiLoading(false)
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400, flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0,1,2].map(i => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#0ea5e9', display: 'inline-block', animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#475569' }}>Synchronizing cluster intelligence...</div>
    </div>
  )

  const filtered = filter === 'all' ? outbreaks : outbreaks.filter(o => o.status?.toLowerCase() === filter)
  const activeClusters = outbreaks.filter(o => o.status?.toLowerCase() === 'active').length
  const totalCases = outbreaks.reduce((s, o) => s + o.cases, 0)
  const totalDeaths = outbreaks.reduce((s, o) => s + (o.deaths || 0), 0)

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      
      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Tracked Clusters" value={outbreaks.length} delta="90-day surveillance" color="#0ea5e9" icon="🧬" ac="rgba(14,165,233,0.15)" />
        <StatCard label="Active Hotspots" value={activeClusters} delta="Immediate response required" deltaUp={false} color="#ef4444" icon="🚨" ac="rgba(239,68,68,0.15)" />
        <StatCard label="Total Affected" value={totalCases.toLocaleString()} delta="Confirmed case tally" color="#f97316" icon="👥" ac="rgba(249,115,22,0.15)" />
        <StatCard label="Fatality Tally" value={totalDeaths} delta={`CFR: ${totalCases ? ((totalDeaths/totalCases)*100).toFixed(1) : 0}%`} deltaUp={false} color="#a78bfa" icon="⚠️" ac="rgba(167,139,250,0.15)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
        {/* Left Column: Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Filters */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginRight: 4 }}>Filter:</span>
            {['all','active','contained','resolved'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 16px', borderRadius: 20, border: `1px solid ${filter===f ? '#0ea5e9' : 'rgba(255,255,255,0.08)'}`, background: filter===f ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.03)', color: filter===f ? '#38bdf8' : '#64748b', fontSize: 12, fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.2s' }}>
                {f}
              </button>
            ))}
          </div>

          {/* Cards list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map((ob, i) => {
              const cfg = STATUS_CFG[ob.status?.toLowerCase()] || STATUS_CFG.active
              const isSelected = selected?._id === ob._id || selected?.id === ob.id
              return (
                <div
                  key={i}
                  onClick={() => { setSelected(ob); setAiReport('') }}
                  style={{
                    background: isSelected ? 'rgba(14,165,233,0.08)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isSelected ? 'rgba(14,165,233,0.4)' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: 14, padding: '18px 20px', cursor: 'pointer', transition: 'all 0.25s',
                    boxShadow: isSelected ? '0 0 0 1px rgba(14,165,233,0.2), 0 4px 20px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.15)',
                    position: 'relative', overflow: 'hidden',
                  }}
                  onMouseOver={e => { if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)' }}
                  onMouseOut={e => { if (!isSelected) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)' }}
                >
                  {/* Left accent */}
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: cfg.color, borderRadius: '14px 0 0 14px' }} />
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#475569', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{ob.id}</span>
                      <span style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9' }}>{ob.disease}</span>
                    </div>
                    <span style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color, fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 20, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '1px' }}>{cfg.label}</span>
                  </div>
                  
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>📍 {ob.location}</div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                    {[
                      { label: 'Cases', val: ob.cases, color: '#94a3b8' },
                      { label: 'Deaths', val: ob.deaths || 0, color: ob.deaths > 0 ? '#f87171' : '#94a3b8' },
                      { label: 'R0 Index', val: ob.r0, color: ob.r0 > 1.5 ? '#f87171' : '#34d399' },
                      { label: 'Contacts', val: ob.contacts, color: '#94a3b8' },
                    ].map(m => (
                      <div key={m.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ fontSize: 9, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>{m.label}</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: m.color, fontFamily: "'Outfit', sans-serif" }}>{m.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Detail panel */}
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, animation: 'fadeUp 0.3s ease' }}>
            
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
              <div style={{ padding: '18px 20px', background: `linear-gradient(135deg, ${(STATUS_CFG[selected.status?.toLowerCase()] || STATUS_CFG.active).color}18, rgba(0,0,0,0))`, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: 12, color: '#64748b', fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>{selected.id} · {selected.location}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 800, color: '#f8fafc', marginBottom: 8 }}>{selected.disease}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>🔍 Source: {selected.source}</div>
              </div>
              
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 12 }}>
                    <div style={{ fontSize: 9, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Onset</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{selected.day0}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 12 }}>
                    <div style={{ fontSize: 9, color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>R0 Spread Index</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: selected.r0 > 1.5 ? '#f87171' : '#34d399' }}>{selected.r0}</div>
                  </div>
                </div>

                {/* Progress bars */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 6 }}>
                    <span>Containment Progress</span>
                    <span style={{ color: '#38bdf8' }}>{selected.status === 'resolved' ? '100' : selected.status === 'contained' ? '65' : '30'}%</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${selected.status === 'resolved' ? 100 : selected.status === 'contained' ? 65 : 30}%`, background: 'linear-gradient(90deg, #0ea5e9, #8b5cf6)', borderRadius: 99, transition: 'width 1s ease' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* AI Report Button */}
            <div style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 16, padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#a78bfa', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 16 }}>🤖</span> AI Investigation Report
              </div>
              <button
                onClick={() => generateReport(selected)}
                disabled={aiLoading}
                style={{ width: '100%', padding: '10px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: aiLoading ? 'wait' : 'pointer', marginBottom: aiReport ? 12 : 0, opacity: aiLoading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {aiLoading ? (
                  <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }}></span> Analyzing...</>
                ) : 'Generate AI Risk Assessment'}
              </button>
              {aiReport && (
                <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.7, whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.2)', padding: 14, borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)' }}>
                  {aiReport}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
