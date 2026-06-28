import { useState, useEffect } from 'react'
import { Card, Badge, StatCard } from '../components/UI'
import { data as dataApi, ai as aiApi } from '../utils/api'

const COVERAGE_COLOR = (pct) => {
  if (pct >= 85) return '#10b981'
  if (pct >= 60) return '#f59e0b'
  return '#ef4444'
}

export default function VaccinationPage({ onToast }) {
  const [vaccines, setVaccines] = useState([])
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    dataApi.vaccination()
      .then(d => { setVaccines(d.vaccines); if (d.vaccines.length) setSelected(d.vaccines[0]) })
      .catch(err => { if(onToast) onToast('⚠ Error loading vaccination data') })
      .finally(() => setLoading(false))
  }, [])

  async function generateInsights() {
    setAiLoading(true); setInsights(null)
    try {
      const r = await aiApi.vaccinationInsights(vaccines)
      setInsights(r.insights)
    } catch (e) {
      onToast('⚠ AI error: ' + e.message)
    }
    setAiLoading(false)
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400, flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0,1,2].map(i => <span key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', display: 'inline-block', animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#475569' }}>Loading immunization data...</div>
    </div>
  )

  const avgCoverage = vaccines.length ? Math.round(vaccines.reduce((sum, v) => sum + v.coverage, 0) / vaccines.length) : 0
  const whoEndorsed = vaccines.filter(v => v.whoEndorsed).length
  const belowTarget = vaccines.filter(v => v.coverage < (v.target || 80)).length

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
        <StatCard label="Tracked Programmes" value={vaccines.length} delta="National campaigns" color="#8b5cf6" icon="💉" ac="rgba(139,92,246,0.15)" />
        <StatCard label="Avg. Coverage" value={`${avgCoverage}%`} delta={avgCoverage >= 85 ? '✓ Above WHO target' : '⚠ Below WHO target'} deltaUp={avgCoverage >= 85} color={COVERAGE_COLOR(avgCoverage)} icon="📊" ac={`${COVERAGE_COLOR(avgCoverage)}22`} />
        <StatCard label="WHO Endorsed" value={whoEndorsed} delta={`${vaccines.length - whoEndorsed} under review`} color="#10b981" icon="🌍" ac="rgba(16,185,129,0.15)" />
        <StatCard label="Below Target" value={belowTarget} delta="Need intervention" deltaUp={false} color="#ef4444" icon="⚠️" ac="rgba(239,68,68,0.15)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        {/* Main Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Immunization Coverage Tracker" badge={<Badge color="green">WHO Data</Badge>} action={<button onClick={() => onToast('Syncing data pools...')} style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(14,165,233,0.3)', background: 'rgba(14,165,233,0.1)', color: '#38bdf8', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>⟳ Sync</button>}>
            <div style={{ padding: '0 4px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Vaccine / Programme', 'Disease', 'Coverage vs Target', 'Cold Chain', 'Status'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '14px 16px', fontSize: 10, fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontFamily: "'JetBrains Mono', monospace" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vaccines.map((v, i) => {
                    const isSelected = selected?.name === v.name
                    const color = COVERAGE_COLOR(v.coverage)
                    const target = v.target || 80
                    return (
                      <tr
                        key={i}
                        onClick={() => setSelected(v)}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', cursor: 'pointer', background: isSelected ? 'rgba(14,165,233,0.06)' : 'transparent', transition: 'background 0.2s' }}
                        onMouseOver={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                        onMouseOut={e => { if (!isSelected) e.currentTarget.style.background = 'transparent' }}
                      >
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: '#f1f5f9' }}>{v.name}</div>
                          <div style={{ fontSize: 11, color: '#475569', fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{v.schedule}</div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#94a3b8', fontSize: 13 }}>{v.disease}</td>
                        <td style={{ padding: '14px 16px', minWidth: 180 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ flex: 1, position: 'relative' }}>
                              <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden', marginBottom: 4 }}>
                                <div style={{ height: '100%', width: `${v.coverage}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 99, transition: 'width 1s ease', boxShadow: `0 0 8px ${color}66` }} />
                              </div>
                              {/* Target marker */}
                              <div style={{ position: 'absolute', top: '-2px', left: `${target}%`, width: 2, height: 12, background: '#64748b', borderRadius: 2 }} />
                            </div>
                            <span style={{ fontWeight: 800, fontSize: 13, color, minWidth: 38, fontFamily: "'Outfit', sans-serif" }}>{v.coverage}%</span>
                          </div>
                          <div style={{ fontSize: 10, color: '#334155', marginTop: 2 }}>Target: {target}%</div>
                        </td>
                        <td style={{ padding: '14px 16px', fontSize: 12, color: '#64748b' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span>❄️</span>
                            <span>{v.coldChain || '2-8°C'}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <Badge color={v.status === 'active' ? 'green' : v.status === 'rollout' ? 'yellow' : 'cyan'}>
                            {(v.status || 'active').toUpperCase()}
                          </Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          
          {/* Selected Detail */}
          {selected && (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden', animation: 'fadeUp 0.3s ease' }}>
              <div style={{ padding: '18px 20px', background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(14,165,233,0.05))', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4, fontFamily: "'JetBrains Mono', monospace" }}>{selected.disease}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 800, color: '#f8fafc' }}>{selected.name}</div>
              </div>
              <div style={{ padding: 20 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  {[
                    { label: 'Coverage', val: `${selected.coverage}%`, color: COVERAGE_COLOR(selected.coverage) },
                    { label: 'Efficacy', val: `${selected.efficacy || '?'}%`, color: '#10b981' },
                    { label: 'Doses Given', val: selected.dosesAdministered ? (selected.dosesAdministered/1e6).toFixed(0)+'M' : 'N/A', color: '#0ea5e9' },
                    { label: 'WHO Status', val: selected.whoEndorsed ? 'Endorsed' : 'Review', color: selected.whoEndorsed ? '#34d399' : '#f59e0b' },
                  ].map(m => (
                    <div key={m.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '12px' }}>
                      <div style={{ fontSize: 9, color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{m.label}</div>
                      <div style={{ fontSize: 17, fontWeight: 800, color: m.color, fontFamily: "'Outfit', sans-serif" }}>{m.val}</div>
                    </div>
                  ))}
                </div>
                
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8, fontWeight: 600 }}>Coverage Gap</div>
                  <div style={{ height: 10, background: 'rgba(255,255,255,0.05)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${selected.coverage}%`, background: `linear-gradient(90deg, ${COVERAGE_COLOR(selected.coverage)}, ${COVERAGE_COLOR(selected.coverage)}aa)`, borderRadius: 99, transition: 'width 0.8s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11 }}>
                    <span style={{ color: COVERAGE_COLOR(selected.coverage), fontWeight: 700 }}>{selected.coverage}% achieved</span>
                    <span style={{ color: '#475569' }}>{selected.target || 80}% target</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* AI Insights Widget */}
          <div style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(14,165,233,0.05))', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 16, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 20 }}>🧠</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#a78bfa', fontFamily: "'Outfit', sans-serif" }}>Gemini AI Strategy</div>
                <div style={{ fontSize: 11, color: '#475569' }}>Cold chain & gap analysis</div>
              </div>
            </div>
            
            <button
              onClick={generateInsights}
              disabled={aiLoading}
              style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #7c3aed, #2563eb)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: aiLoading ? 'wait' : 'pointer', marginBottom: insights ? 16 : 0, opacity: aiLoading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(124,58,237,0.35)' }}
            >
              {aiLoading ? (
                <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }}></span> Analyzing vaccination data...</>
              ) : '✨ Generate AI Insights'}
            </button>
            
            {!insights && !aiLoading && (
              <div style={{ fontSize: 12, color: '#475569', textAlign: 'center', paddingTop: 4 }}>
                Click to analyze coverage gaps using Gemini AI
              </div>
            )}
            
            {insights && (
              <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.7, whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.2)', padding: 14, borderRadius: 10, border: '1px solid rgba(255,255,255,0.05)', maxHeight: 300, overflowY: 'auto' }}>
                {insights}
              </div>
            )}
          </div>
        </div>
      </div>
      
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
