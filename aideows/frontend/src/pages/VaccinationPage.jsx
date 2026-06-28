import { useState, useEffect } from 'react'
import { Card, Badge } from '../components/UI'
import { data as dataApi } from '../utils/api'

const VAX_STATES = [
  { name:'Kerala',     coverage:88, doses:13200000, cold_chain:'Excellent', campaigns:5 },
  { name:'Tamil Nadu', coverage:81, doses:19800000, cold_chain:'Good',      campaigns:4 },
  { name:'Delhi',      coverage:79, doses:11400000, cold_chain:'Good',      campaigns:4 },
  { name:'Gujarat',    coverage:75, doses:22800000, cold_chain:'Good',      campaigns:3 },
  { name:'Maharashtra',coverage:74, doses:24500000, cold_chain:'Good',      campaigns:3 },
  { name:'Karnataka',  coverage:72, doses:21000000, cold_chain:'Good',      campaigns:3 },
  { name:'West Bengal',coverage:70, doses:24600000, cold_chain:'Good',      campaigns:3 },
  { name:'Odisha',     coverage:66, doses:14200000, cold_chain:'Fair',      campaigns:2 },
  { name:'Rajasthan',  coverage:61, doses:22100000, cold_chain:'Fair',      campaigns:2 },
  { name:'Assam',      coverage:58, doses:10200000, cold_chain:'Fair',      campaigns:2 },
  { name:'UP',         coverage:55, doses:51000000, cold_chain:'Fair',      campaigns:2 },
  { name:'Bihar',      coverage:49, doses:29800000, cold_chain:'Poor',      campaigns:1 },
]

function covColor(c) {
  if (c >= 80) return '#178a47'
  if (c >= 60) return '#0080aa'
  if (c >= 40) return '#c98a00'
  return '#e8293a'
}

export default function VaccinationPage() {
  const [tab, setTab] = useState('overview')
  const [vaccines, setVaccines] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    dataApi.vaccination().then(d => setVaccines(d.vaccines)).catch(() => {})
  }, [])

  const filtered = vaccines.filter(v =>
    !search || v.disease.toLowerCase().includes(search.toLowerCase()) || v.vaccine.toLowerCase().includes(search.toLowerCase())
  )

  const tabStyle = (t) => ({
    padding:'6px 16px', borderRadius:20, fontSize:10, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
    border:`1px solid ${tab===t?'#0080aa':'#d1dce8'}`,
    background:tab===t?'rgba(0,128,170,.1)':'transparent',
    color:tab===t?'#0080aa':'#6b7f96',
  })

  const statusBadge = (s) => ({
    active:  { bg:'rgba(23,138,71,.13)',  c:'#156838', label:'Active'  },
    limited: { bg:'rgba(200,138,0,.15)',  c:'#996600', label:'Limited' },
    rollout: { bg:'rgba(0,128,170,.12)',  c:'#0080aa', label:'Rollout' },
  }[s] || { bg:'rgba(107,127,150,.12)', c:'#6b7f96', label:s })

  const avgCoverage = vaccines.length ? Math.round(vaccines.reduce((s, v) => s + v.coverage, 0) / vaccines.length) : 0

  return (
    <div style={{ animation:'fadeUp .3s ease' }}>
      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:14 }}>
        {[
          { label:'Vaccines Tracked', val:vaccines.length, color:'#0080aa', icon:'💉' },
          { label:'Avg Coverage',     val:avgCoverage+'%', color: covColor(avgCoverage), icon:'📊' },
          { label:'WHO Approved',     val:vaccines.filter(v=>v.who).length, color:'#178a47', icon:'✅' },
          { label:'States Monitored', val:VAX_STATES.length, color:'#6040a8', icon:'🗺' },
        ].map(s => (
          <div key={s.label} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ fontSize:24 }}>{s.icon}</div>
            <div>
              <div style={{ fontFamily:'monospace', fontSize:22, fontWeight:700, color:s.color }}>{s.val}</div>
              <div style={{ fontSize:10, color:'#6b7f96' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap' }}>
        {[['overview','Overview'],['database','Vaccine DB'],['states','State Coverage'],['coldchain','Cold Chain']].map(([id,lbl]) => (
          <button key={id} onClick={() => setTab(id)} style={tabStyle(id)}>{lbl}</button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <Card title="Coverage vs Target">
            <div style={{ padding:14 }}>
              {vaccines.slice(0,8).map(v => (
                <div key={v.disease} style={{ marginBottom:10 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, marginBottom:4 }}>
                    <span style={{ fontWeight:500 }}>{v.disease}</span>
                    <span style={{ fontFamily:'monospace', color:covColor(v.coverage), fontWeight:600 }}>{v.coverage}% / {v.target}%</span>
                  </div>
                  <div style={{ height:8, background:'#f1f5f9', borderRadius:4, position:'relative', overflow:'hidden' }}>
                    <div style={{ position:'absolute', top:0, left:0, height:'100%', width:v.target+'%', background:'rgba(0,128,170,.15)', borderRadius:4 }}/>
                    <div style={{ position:'absolute', top:0, left:0, height:'100%', width:v.coverage+'%', background:covColor(v.coverage), borderRadius:4, transition:'width 1s ease' }}/>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="State Coverage Overview">
            <div style={{ padding:14 }}>
              {VAX_STATES.slice(0,8).map(s => (
                <div key={s.name} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:7 }}>
                  <span style={{ width:80, fontSize:10, color:'#6b7f96', flexShrink:0, fontWeight:500 }}>{s.name}</span>
                  <div style={{ flex:1, height:8, background:'#f1f5f9', borderRadius:4, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:s.coverage+'%', background:covColor(s.coverage), borderRadius:4, transition:'width 1s ease' }}/>
                  </div>
                  <span style={{ fontFamily:'monospace', fontSize:10, color:covColor(s.coverage), fontWeight:600, width:32, textAlign:'right' }}>{s.coverage}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* DATABASE */}
      {tab === 'database' && (
        <div>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vaccine or disease…"
            style={{ width:'100%', background:'#fff', border:'1px solid #d1dce8', borderRadius:8, color:'#1a2332', fontSize:12, padding:'9px 13px', outline:'none', fontFamily:'inherit', marginBottom:12 }}
          />
          <Card>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
              <thead><tr>{['Disease','Vaccine','Schedule','Coverage','Target','Efficacy','Cold Chain','Status'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'8px 12px', fontSize:9, fontWeight:600, color:'#6b7f96', textTransform:'uppercase', letterSpacing:'.5px', borderBottom:'1px solid #d1dce8', background:'#f8fafc', fontFamily:'monospace' }}>{h}</th>
              ))}</tr></thead>
              <tbody>{filtered.map(v => {
                const sb = statusBadge(v.status)
                return (
                  <tr key={v.disease} style={{ borderBottom:'1px solid #f1f5f9' }}
                    onMouseOver={e=>e.currentTarget.style.background='#f8fafc'}
                    onMouseOut={e=>e.currentTarget.style.background='transparent'}
                  >
                    <td style={{ padding:'9px 12px', fontWeight:600 }}>{v.disease}</td>
                    <td style={{ padding:'9px 12px', fontSize:10, color:'#6b7f96' }}>{v.vaccine}</td>
                    <td style={{ padding:'9px 12px', fontFamily:'monospace', fontSize:10 }}>{v.schedule}</td>
                    <td style={{ padding:'9px 12px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <div style={{ width:40, height:5, background:'#f1f5f9', borderRadius:3, overflow:'hidden' }}>
                          <div style={{ height:'100%', width:v.coverage+'%', background:covColor(v.coverage), borderRadius:3 }}/>
                        </div>
                        <span style={{ fontFamily:'monospace', fontSize:10, color:covColor(v.coverage), fontWeight:600 }}>{v.coverage}%</span>
                      </div>
                    </td>
                    <td style={{ padding:'9px 12px', fontFamily:'monospace', fontSize:10, color:'#6b7f96' }}>{v.target}%</td>
                    <td style={{ padding:'9px 12px', fontFamily:'monospace', fontSize:10, color: v.efficacy>=90?'#178a47':v.efficacy>=70?'#0080aa':'#c98a00', fontWeight:600 }}>{v.efficacy}%</td>
                    <td style={{ padding:'9px 12px', fontSize:10 }}>{v.coldChain}</td>
                    <td style={{ padding:'9px 12px' }}><span style={{ padding:'2px 8px', borderRadius:20, fontSize:9, fontWeight:600, background:sb.bg, color:sb.c }}>{sb.label}</span></td>
                  </tr>
                )
              })}</tbody>
            </table>
          </Card>
        </div>
      )}

      {/* STATES */}
      {tab === 'states' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:10 }}>
          {VAX_STATES.map(s => {
            const col = covColor(s.coverage)
            const ccColor = { Excellent:'#178a47', Good:'#0080aa', Fair:'#c98a00', Poor:'#e8293a' }[s.cold_chain] || '#6b7f96'
            return (
              <div key={s.name} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:14 }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:10 }}>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700 }}>{s.name}</div>
                  <div style={{ fontFamily:'monospace', fontSize:18, fontWeight:700, color:col }}>{s.coverage}%</div>
                </div>
                <div style={{ height:6, background:'#f1f5f9', borderRadius:3, overflow:'hidden', marginBottom:10 }}>
                  <div style={{ height:'100%', width:s.coverage+'%', background:col, borderRadius:3 }}/>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
                  {[['Doses',s.doses.toLocaleString(),'#0080aa'],['Cold Chain',s.cold_chain,ccColor],['Campaigns',s.campaigns+' this yr','#6040a8']].map(([k,v,c]) => (
                    <div key={k} style={{ background:'#f8fafc', borderRadius:6, padding:'6px 9px' }}>
                      <div style={{ fontSize:8, color:'#8899aa', textTransform:'uppercase', letterSpacing:'.4px', marginBottom:2, fontFamily:'monospace' }}>{k}</div>
                      <div style={{ fontSize:11, fontWeight:600, color:c }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* COLD CHAIN */}
      {tab === 'coldchain' && (
        <div>
          <div style={{ background:'rgba(0,128,170,.06)', border:'1px solid rgba(0,128,170,.2)', borderRadius:10, padding:'12px 16px', marginBottom:14, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:20 }}>❄</span>
            <div>
              <div style={{ fontWeight:600, fontSize:13 }}>Cold Chain Integrity Monitoring</div>
              <div style={{ fontSize:11, color:'#6b7f96' }}>All vaccines require 2–8°C storage. Real-time tracking across 247 cold storage points.</div>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:10 }}>
            {VAX_STATES.map(s => {
              const ccColor = { Excellent:'#178a47', Good:'#0080aa', Fair:'#c98a00', Poor:'#e8293a' }[s.cold_chain]
              return (
                <div key={s.name} style={{ background:'#fff', border:`1px solid ${ccColor}33`, borderRadius:10, padding:14 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                    <div style={{ fontWeight:600, fontSize:12 }}>{s.name}</div>
                    <span style={{ padding:'2px 8px', borderRadius:20, fontSize:9, fontWeight:600, background:ccColor+'18', color:ccColor }}>{s.cold_chain}</span>
                  </div>
                  <div style={{ fontSize:10, color:'#6b7f96', fontFamily:'monospace' }}>Storage points: {s.campaigns * 8} · Temp: 2–8°C</div>
                  <div style={{ marginTop:8, height:4, background:'#f1f5f9', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ height:'100%', width: s.cold_chain==='Excellent'?'100%':s.cold_chain==='Good'?'80%':s.cold_chain==='Fair'?'55%':'30%', background:ccColor, borderRadius:2 }}/>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
