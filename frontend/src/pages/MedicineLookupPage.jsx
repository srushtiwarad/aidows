import { useState } from 'react'
import { Badge } from '../components/UI'
import { ai } from '../utils/api'

const QUICK_QUERIES = [
  'Paracetamol', 'Amoxicillin', 'Azithromycin', 'Metformin',
  'Ciprofloxacin', 'Ibuprofen', 'Artesunate', 'Doxycycline'
]

const INP = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: '#e2e8f0', fontSize: 14, padding: '14px 18px', outline: 'none', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }

export default function MedicineLookupPage({ onToast }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  async function doSearch(term) {
    const q = (term || query).trim()
    if (!q) { if (onToast) onToast('⚠ Please enter a medicine name'); return }
    setLoading(true); setResult(null)
    try {
      const res = await ai.medicine(q)
      const entry = { term: q, info: res.info, ts: new Date() }
      setResult(entry)
      setHistory(prev => [entry, ...prev.filter(h => h.term !== q)].slice(0, 6))
      setQuery('')
    } catch (err) {
      if (onToast) onToast('⚠ ' + err.message)
    }
    setLoading(false)
  }

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      
      {/* Search bar + quick pills */}
      <div style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(139,92,246,0.05))', border: '1px solid rgba(14,165,233,0.15)', borderRadius: 16, padding: 28 }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, color: '#f8fafc', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 28 }}>💊</span> Clinical Pharmacology Reference
          </div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Powered by Google's Gemini · Drug info, dosage, interactions, contraindications</div>
        </div>
        
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doSearch()}
            placeholder="Search drug name, e.g. Paracetamol, Artemether..."
            style={{ ...INP, flex: 1 }}
            autoFocus
          />
          <button
            onClick={() => doSearch()}
            disabled={loading || !query.trim()}
            style={{ padding: '14px 28px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #0ea5e9, #6366f1)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: loading || !query.trim() ? 'not-allowed' : 'pointer', opacity: loading || !query.trim() ? 0.6 : 1, fontFamily: "'Outfit', sans-serif", boxShadow: '0 6px 20px rgba(14,165,233,0.4)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}
          >
            {loading ? (
              <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }} />
            ) : '🔍'}
            {loading ? 'Searching...' : 'Lookup'}
          </button>
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
          <span style={{ fontSize: 11, color: '#475569', fontWeight: 600, display: 'flex', alignItems: 'center' }}>Quick search:</span>
          {QUICK_QUERIES.map(q => (
            <button key={q} onClick={() => doSearch(q)} style={{ padding: '5px 14px', borderRadius: 20, border: '1px solid rgba(14,165,233,0.25)', background: 'rgba(14,165,233,0.07)', color: '#38bdf8', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(14,165,233,0.15)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(14,165,233,0.07)'}
            >{q}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: history.length ? '1fr 220px' : '1fr', gap: 20 }}>
        
        {/* Main Result */}
        <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', minHeight: 400, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)' }}>
            <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>
              Drug Information
            </h3>
            {result && <Badge color="cyan">{result.term}</Badge>}
          </div>
          
          <div style={{ flex: 1, padding: 28, overflowY: 'auto' }}>
            {loading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 280, gap: 20 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[0,1,2,3,4].map(i => (
                    <div key={i} style={{ width: 5, height: 28, borderRadius: 4, background: `hsl(${200 + i * 15}, 80%, 60%)`, animation: `pulse 0.7s ${i * 0.1}s ease-in-out infinite` }} />
                  ))}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#38bdf8', letterSpacing: '1px', marginBottom: 4 }}>QUERYING PHARMACOLOGY DATABASE</div>
                  <div style={{ fontSize: 12, color: '#475569' }}>Gemini is analyzing drug interactions & clinical data...</div>
                </div>
              </div>
            )}
            
            {!loading && !result && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 280, gap: 14, opacity: 0.5 }}>
                <div style={{ fontSize: 56 }}>💊</div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>Clinical Pharmacology Engine Ready</div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Enter a drug name above or click a quick search pill</div>
                </div>
              </div>
            )}
            
            {!loading && result && (
              <div style={{ animation: 'fadeUp 0.4s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, padding: '14px 18px', background: 'rgba(14,165,233,0.08)', borderRadius: 12, border: '1px solid rgba(14,165,233,0.2)' }}>
                  <span style={{ fontSize: 28 }}>💊</span>
                  <div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 800, color: '#f8fafc', marginBottom: 2 }}>{result.term}</div>
                    <div style={{ fontSize: 11, color: '#64748b', fontFamily: "'JetBrains Mono', monospace" }}>
                      Retrieved {result.ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Gemini AI Clinical Reference
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{result.info}</div>
                <div style={{ marginTop: 24, padding: '12px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 12, color: '#fbbf24', display: 'flex', gap: 8 }}>
                  <span>⚠</span>
                  <span>Clinical reference only. Dosage adjustments may apply for renal/hepatic impairment. Always consult current prescribing information.</span>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Search History Sidebar */}
        {history.length > 0 && (
          <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', alignSelf: 'start' }}>
            <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', fontFamily: "'JetBrains Mono', monospace" }}>
              Recent Lookups
            </div>
            <div style={{ padding: 12 }}>
              {history.map((h, i) => (
                <button key={i} onClick={() => setResult(h)} style={{ width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: 10, border: `1px solid ${result?.term === h.term ? 'rgba(14,165,233,0.4)' : 'rgba(255,255,255,0.05)'}`, background: result?.term === h.term ? 'rgba(14,165,233,0.08)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', marginBottom: 8, transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: result?.term === h.term ? '#38bdf8' : '#f1f5f9' }}>{h.term}</span>
                  <span style={{ fontSize: 10, color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>{h.ts.toLocaleTimeString()}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
