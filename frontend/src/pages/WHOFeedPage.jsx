import { useState } from 'react'
import { Badge } from '../components/UI'

const SEV_STYLE = {
  critical: { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   dot: '#ef4444', label: 'CRITICAL', color: '#f87171' },
  warning:  { bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  dot: '#f97316', label: 'ALERT',    color: '#fb923c' },
  positive: { bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.3)',  dot: '#10b981', label: 'UPDATE',   color: '#34d399' },
  info:     { bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.25)', dot: '#0ea5e9', label: 'INFO',     color: '#38bdf8' },
}

const SRC_LABELS = {
  'who-direct':    { label: 'WHO Direct RSS',         color: '#34d399', icon: '📡' },
  'rss2json':      { label: 'RSS2JSON Feed',           color: '#34d399', icon: '📡' },
  'allorigins':    { label: 'via Proxy',               color: '#fbbf24', icon: '🔄' },
  'corsproxy':     { label: 'via Proxy',               color: '#fbbf24', icon: '🔄' },
  'claude-ai':     { label: 'Gemini AI Generated',     color: '#a78bfa', icon: '🤖' },
  'static-fallback':{ label: 'Reference Data',        color: '#64748b', icon: '📋' },
}

export default function WHOFeedPage({ whoState, onRefresh, onToast }) {
  const [search, setSearch] = useState('')
  const [sevFilter, setSevFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const items = whoState.items || []
  const src = SRC_LABELS[whoState.src] || { label: whoState.src || 'Unknown', color: '#64748b', icon: '📋' }

  const counts = { critical: 0, warning: 0, positive: 0, info: 0 }
  items.forEach(item => { counts[item.sev] = (counts[item.sev] || 0) + 1 })

  const filtered = items.filter(item => {
    const matchSearch = !search || item.title.toLowerCase().includes(search.toLowerCase()) || (item.desc || '').toLowerCase().includes(search.toLowerCase())
    const matchSev = sevFilter === 'all' || item.sev === sevFilter
    return matchSearch && matchSev
  })

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Status bar */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '14px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
          {whoState.loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {[0,1,2].map(i => <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#0ea5e9', display: 'inline-block', animation: `pulse .9s ${i*.18}s infinite` }} />)}
              <span style={{ fontSize: 12, color: '#0ea5e9', fontFamily: "'JetBrains Mono', monospace" }}>Fetching WHO Disease Outbreak News…</span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>{src.icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: src.color }}>{src.label}</div>
                <div style={{ fontSize: 10, color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>
                  {items.length} items
                  {whoState.lastFetch ? ' · ' + new Date(whoState.lastFetch).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                  {whoState.src === 'static-fallback' && ' · Live fetch unavailable — showing reference data'}
                  {whoState.src === 'claude-ai' && ' · Gemini AI generated — may not reflect latest WHO updates'}
                </div>
              </div>
            </div>
          )}
        </div>
        <button
          onClick={onRefresh}
          disabled={whoState.loading}
          style={{ padding: '8px 18px', borderRadius: 9, border: '1px solid rgba(14,165,233,0.3)', background: 'rgba(14,165,233,0.1)', color: '#38bdf8', fontSize: 12, fontWeight: 700, cursor: whoState.loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: whoState.loading ? .5 : 1, transition: 'all 0.2s' }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(14,165,233,0.2)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(14,165,233,0.1)'}
        >⟳ Refresh</button>
      </div>

      {/* Summary filter tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
        {[['critical','🔴','Critical'],['warning','🟠','Alerts'],['positive','🟢','Updates'],['info','🔵','Info']].map(([sev,ico,lbl]) => (
          <div key={sev} onClick={() => setSevFilter(s => s === sev ? 'all' : sev)}
            style={{ background: sevFilter === sev ? SEV_STYLE[sev].bg : 'rgba(255,255,255,0.02)', border: `1px solid ${sevFilter === sev ? SEV_STYLE[sev].border : 'rgba(255,255,255,0.06)'}`, borderRadius: 12, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'all .2s' }}>
            <span style={{ fontSize: 18 }}>{ico}</span>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, color: SEV_STYLE[sev].color, lineHeight: 1 }}>{counts[sev] || 0}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{lbl}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search bar */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search outbreaks, diseases, regions…"
          style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, padding: '10px 16px', outline: 'none', fontFamily: "'Inter', sans-serif" }}
        />
        <div style={{ display: 'flex', gap: 6 }}>
          {['all','critical','warning','positive','info'].map(f => (
            <button key={f} onClick={() => setSevFilter(f)} style={{ padding: '7px 14px', borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', border: `1px solid ${sevFilter === f ? '#0ea5e9' : 'rgba(255,255,255,0.07)'}`, background: sevFilter === f ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.03)', color: sevFilter === f ? '#38bdf8' : '#64748b', transition: 'all .18s' }}>
              {f === 'all' ? `All (${items.length})` : f.charAt(0).toUpperCase() + f.slice(1) + ` (${counts[f]||0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Feed items */}
      {whoState.loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[0,1,2,3,4,5].map(i => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: '16px 20px' }}>
              <div className="skel" style={{ height: 14, width: '70%', marginBottom: 10 }} />
              <div className="skel" style={{ height: 10, width: '40%', marginBottom: 8 }} />
              <div className="skel" style={{ height: 10, width: '90%' }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '60px 0', textAlign: 'center', color: '#475569' }}>
          <div style={{ fontSize: 48, opacity: .25, marginBottom: 12 }}>📡</div>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 600, marginBottom: 4 }}>No Results</div>
          <div style={{ fontSize: 13 }}>{search ? `No results for "${search}"` : 'No items for this filter'}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((item, i) => {
            const st = SEV_STYLE[item.sev] || SEV_STYLE.info
            const isOpen = expanded === i
            return (
              <div key={i} style={{ background: isOpen ? st.bg : 'rgba(255,255,255,0.02)', border: `1px solid ${isOpen ? st.border : 'rgba(255,255,255,0.06)'}`, borderRadius: 12, overflow: 'hidden', transition: 'all .2s' }}>
                <div onClick={() => setExpanded(isOpen ? null : i)}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 18px', cursor: 'pointer' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: st.dot, flexShrink: 0, marginTop: 5, boxShadow: `0 0 8px ${st.dot}88`, animation: item.sev === 'critical' ? 'pulse 2s infinite' : 'none' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 5, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#f1f5f9', lineHeight: 1.4, flex: 1 }}>{item.title}</span>
                      <span style={{ background: st.bg, color: st.color, padding: '3px 10px', borderRadius: 20, fontSize: 9, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0, border: `1px solid ${st.border}`, letterSpacing: '1px' }}>{st.label}</span>
                    </div>
                    <div style={{ fontSize: 10, color: '#475569', fontFamily: "'JetBrains Mono', monospace", marginBottom: isOpen ? 0 : 4 }}>
                      {item.date}{item.cat && ` · ${item.cat}`}
                    </div>
                    {!isOpen && item.desc && (
                      <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '92%', marginTop: 4 }}>
                        {item.desc}
                      </div>
                    )}
                  </div>
                  <span style={{ color: '#475569', fontSize: 10, flexShrink: 0, marginTop: 4, transition: 'transform .2s', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                </div>

                {isOpen && (
                  <div style={{ padding: '0 18px 18px 40px', borderTop: `1px solid ${st.border}` }}>
                    <div style={{ paddingTop: 14, fontSize: 13, color: '#cbd5e1', lineHeight: 1.7, marginBottom: 14 }}>
                      {item.desc || 'No description available.'}
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <a href={item.link || 'https://www.who.int/emergencies/disease-outbreak-news'} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, background: st.dot, color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: 'inherit', textDecoration: 'none', boxShadow: `0 4px 12px ${st.dot}55` }}>
                        🔗 Read on WHO.int
                      </a>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.05)', color: '#64748b', fontSize: 11, fontFamily: "'JetBrains Mono', monospace", border: '1px solid rgba(255,255,255,0.07)' }}>
                        {src.icon} {src.label}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Footer */}
      {!whoState.loading && items.length > 0 && (
        <div style={{ padding: '12px 18px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 10, fontSize: 11, color: '#475569', lineHeight: 1.6 }}>
          📋 Source: <strong style={{ color: src.color }}>{src.label}</strong>
          {whoState.src === 'static-fallback' && ' — Live WHO RSS unavailable. Click Refresh to retry.'}
          {whoState.src === 'claude-ai' && ' — Live RSS unavailable, Gemini AI generated summaries. Visit who.int for official data.'}
          {['who-direct','rss2json','allorigins','corsproxy'].includes(whoState.src) && ' — Live WHO Disease Outbreak News. Updates every 15 minutes.'}
        </div>
      )}
    </div>
  )
}
