// ── Diseases Page ──
import { useState, useEffect } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { Card, Badge } from '../components/UI'
import { data as dataApi } from '../utils/api'

const R_BG  = { low: 'rgba(23,138,71,.1)',  medium: 'rgba(200,138,0,.14)', high: 'rgba(255,107,43,.12)', critical: 'rgba(220,40,55,.15)' }
const R_COL = { low: '#1a7a3d', medium: '#996600', high: '#cc4400', critical: '#cc2233' }

export function DiseasesPage() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [modal, setModal] = useState(null)
  const [diseases, setDiseases] = useState([])

  useEffect(() => {
    dataApi.diseases().then(d => setDiseases(d.diseases)).catch(() => {})
  }, [])

  const filtered = diseases.filter(d =>
    (!q || d.n.toLowerCase().includes(q.toLowerCase()) || d.sym.some(s => s.toLowerCase().includes(q.toLowerCase()))) &&
    (!cat || d.cat === cat)
  )

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search disease, symptom…" style={{ flex: 1, minWidth: 180, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 7, color: '#f8fafc', fontSize: 11, padding: '7px 10px', outline: 'none', fontFamily: 'inherit' }} />
        <select value={cat} onChange={e => setCat(e.target.value)} style={{ width: 160, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 7, color: '#f8fafc', fontSize: 11, padding: '7px 10px', outline: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="">All Categories</option>
          <option value="vector_borne">Vector-borne</option>
          <option value="respiratory">Respiratory</option>
          <option value="waterborne">Waterborne</option>
          <option value="zoonotic">Zoonotic</option>
          <option value="emerging">Emerging</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 10 }}>
        {filtered.map(d => (
          <div key={d.n} onClick={() => setModal(d)}
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 10, padding: 12, cursor: 'pointer', transition: 'border-color .15s' }}
            onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(14,165,233,0.3)'}
            onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3, flex: 1, paddingRight: 8, color: '#f1f5f9' }}>{d.n}</div>
              <span style={{ background: R_BG[d.r], color: R_COL[d.r], padding: '2px 7px', borderRadius: 20, fontSize: 9, fontWeight: 700, flexShrink: 0 }}>{d.r}</span>
            </div>
            <div style={{ fontSize: 9, color: '#94a3b8', marginBottom: 5, fontFamily: 'monospace' }}>{d.icd} · {d.cat.replace('_', ' ')} · CFR {d.cfr}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 6 }}>
              {d.sym.slice(0, 3).map(s => <span key={s} style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', padding: '2px 7px', borderRadius: 20, fontSize: 9 }}>{s}</span>)}
              {d.sym.length > 3 && <span style={{ fontSize: 9, color: '#64748b', alignSelf: 'center' }}>+{d.sym.length - 3}</span>}
            </div>
            {d.vax && <div style={{ fontSize: 9, color: '#10b981', fontFamily: 'monospace' }}>💉 Vaccine available</div>}
            <div style={{ fontSize: 9, color: '#0ea5e9', marginTop: 4, fontFamily: 'monospace' }}>Click for radar profile →</div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div onClick={e => { if (e.target === e.currentTarget) setModal(null) }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, animation: 'overlayIn .15s ease' }}>
          <div style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, width: 560, maxHeight: '80vh', overflowY: 'auto', padding: 22, boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>{modal.n}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#94a3b8' }}>ICD-11: {modal.icd} · CFR: {modal.cfr}</div>
              </div>
              <button onClick={() => setModal(null)} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', borderRadius: 5, padding: '3px 9px', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, fontWeight: 600, color: '#94a3b8', textAlign: 'center', marginBottom: 4, fontFamily: 'monospace' }}>RISK PROFILE RADAR</div>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={modal.radar} margin={{ top: 10, right: 40, bottom: 10, left: 40 }}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="a" tick={{ fill: '#94a3b8', fontSize: 9, fontFamily: 'monospace' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 7 }} axisLine={false} />
                  <Radar name={modal.n} dataKey="v" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.18} strokeWidth={2} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 7, fontSize: 11, color: '#e2e8f0' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 12 }}>
              {[['Category', modal.cat.replace('_', ' ')], ['Risk Level', modal.r], ['Vaccine', modal.vax ? '✓ Available' : '✗ Not available'], ['ICD-11', modal.icd]].map(([k, v]) => (
                <div key={k} style={{ background: 'rgba(255,255,255,0.03)', padding: '7px 10px', borderRadius: 7 }}>
                  <div style={{ fontSize: 8, color: '#64748b', textTransform: 'uppercase', marginBottom: 2, fontFamily: 'monospace' }}>{k}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#f1f5f9' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 9, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 7, fontFamily: 'monospace' }}>Symptoms</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {modal.sym.map(s => <span key={s} style={{ background: 'rgba(255,255,255,0.05)', color: '#94a3b8', padding: '3px 9px', borderRadius: 20, fontSize: 10 }}>{s}</span>)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Countries Page ──
export function CountriesPage() {
  const [reg, setReg] = useState('All')
  const [search, setSearch] = useState('')
  const [countries, setCountries] = useState([])

  useEffect(() => {
    dataApi.countries().then(d => setCountries(d.countries)).catch(() => {})
  }, [])

  const filtered = countries.filter(c => (reg === 'All' || c.reg === reg) && (!search || c.n.toLowerCase().includes(search.toLowerCase()))).sort((a, b) => b.d - a.d)
  const top10 = filtered.slice(0, 10)

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {['All','Africa','Asia','Americas','Europe'].map(r => (
            <button key={r} onClick={() => setReg(r)} style={{ padding: '4px 12px', borderRadius: 20, border: `1px solid ${reg === r ? '#0ea5e9' : 'rgba(255,255,255,0.1)'}`, background: reg === r ? 'rgba(14,165,233,0.15)' : 'transparent', color: reg === r ? '#0ea5e9' : '#94a3b8', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{r}</button>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" style={{ marginLeft: 'auto', width: 150, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 7, color: '#f8fafc', fontSize: 11, padding: '6px 10px', outline: 'none', fontFamily: 'inherit' }} />
      </div>

      <Card title="DALYs per 100,000 — Top 10" style={{ marginBottom: 12 }}>
        <div style={{ padding: '12px 8px' }}>
          <ResponsiveContainer width="100%" height={Math.max(220, top10.length * 35)}>
            <BarChart data={top10} layout="vertical" margin={{ left: 8, right: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 8, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="n" tick={{ fill: '#94a3b8', fontSize: 9 }} tickLine={false} axisLine={false} width={80} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 7, fontSize: 11, color: '#e2e8f0' }} />
              <Bar dataKey="d" name="DALYs/100k" radius={[0, 4, 4, 0]}>
                {top10.map((c, i) => <Cell key={i} fill={c.d > 10000 ? '#f87171' : c.d > 5000 ? '#f97316' : '#0ea5e9'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
          <thead>
            <tr>{['#','Country','Region','DALYs/100k','Cases/yr','Vaccination'].map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '7px 12px', fontSize: 9, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '.6px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontFamily: 'monospace' }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr key={c.n} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '8px 12px', color: '#64748b', fontFamily: 'monospace' }}>{i + 1}</td>
                <td style={{ padding: '8px 12px', fontWeight: 600, color: '#f1f5f9' }}>{c.n}</td>
                <td style={{ padding: '8px 12px' }}><Badge color="muted">{c.reg}</Badge></td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', color: '#cbd5e1' }}>{c.d.toLocaleString()}</td>
                <td style={{ padding: '8px 12px', fontFamily: 'monospace', color: '#cbd5e1' }}>{c.c.toLocaleString()}</td>
                <td style={{ padding: '8px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 52, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: c.v + '%', background: c.v > 75 ? '#10b981' : c.v > 50 ? '#f59e0b' : '#ef4444', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontFamily: 'monospace', fontSize: 10, color: '#cbd5e1' }}>{c.v}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
