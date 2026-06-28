import { useState } from 'react'
import { Card, Badge } from '../components/UI'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const CLUSTERS = [
  { id:'OB001', disease:'Dengue Fever',    location:'Chennai, TN',   lat:13.08, lng:80.27, cases:142, deaths:3,  r0:1.8, status:'active',    day0:'2025-01-08', contacts:387, source:'Stagnant water near construction',    color:'#e8293a' },
  { id:'OB002', disease:'Malaria',         location:'Kolkata, WB',   lat:22.57, lng:88.36, cases:98,  deaths:2,  r0:1.6, status:'active',    day0:'2025-01-10', contacts:210, source:'Artemisinin-resistant P.falciparum',   color:'#e05e10' },
  { id:'OB003', disease:'Leptospirosis',   location:'Mumbai, MH',    lat:19.07, lng:72.88, cases:67,  deaths:1,  r0:1.2, status:'contained', day0:'2025-01-05', contacts:145, source:'Post-flood waterlogging, Dharavi',     color:'#0080aa' },
  { id:'OB004', disease:'Nipah Virus',     location:'Kozhikode, KL', lat:11.25, lng:75.78, cases:3,   deaths:1,  r0:0.9, status:'active',    day0:'2025-01-14', contacts:62,  source:'Fruit bat exposure at farm',           color:'#6040a8' },
  { id:'OB005', disease:'Typhoid Fever',   location:'Jaipur, RJ',    lat:26.91, lng:75.79, cases:45,  deaths:0,  r0:1.4, status:'active',    day0:'2025-01-09', contacts:118, source:'Municipal water supply contamination', color:'#c98a00' },
  { id:'OB006', disease:'Cholera',         location:'Patna, BR',     lat:25.59, lng:85.13, cases:31,  deaths:2,  r0:2.1, status:'active',    day0:'2025-01-12', contacts:89,  source:'Open defecation near Ganga river',    color:'#e8293a' },
  { id:'OB007', disease:'Scrub Typhus',    location:'Pune, MH',      lat:18.52, lng:73.85, cases:28,  deaths:0,  r0:1.1, status:'contained', day0:'2025-01-03', contacts:76,  source:'Mite exposure during paddy harvest',   color:'#178a47' },
  { id:'OB008', disease:'Hepatitis A',     location:'Surat, GJ',     lat:21.17, lng:72.83, cases:19,  deaths:0,  r0:1.7, status:'resolved',  day0:'2024-12-28', contacts:54,  source:'Contaminated street food vendor',     color:'#178a47' },
]

function makeCurve(cases, r0) {
  const days = []
  let current = 1
  for (let i = 0; i < 20; i++) {
    const d = new Date('2025-01-01')
    d.setDate(d.getDate() + i)
    current = Math.min(cases, Math.round(current * (1 + (r0 - 1) * 0.18 + (Math.random() - 0.5) * 0.1)))
    days.push({ day: `D${i+1}`, cases: current })
  }
  return days
}

const STATUS_STYLE = {
  active:    { bg:'rgba(220,40,55,.1)',  border:'rgba(220,40,55,.3)',  dot:'#e8293a', label:'Active'    },
  contained: { bg:'rgba(0,128,170,.08)', border:'rgba(0,128,170,.25)', dot:'#0080aa', label:'Contained' },
  resolved:  { bg:'rgba(23,138,71,.08)', border:'rgba(23,138,71,.2)',  dot:'#178a47', label:'Resolved'  },
}

export default function OutbreakPage() {
  const [selected, setSelected] = useState(CLUSTERS[0])
  const [tab, setTab] = useState('epi')

  const curve = makeCurve(selected.cases, selected.r0)
  const daysSince = Math.floor((Date.now() - new Date(selected.day0).getTime()) / 86400000)
  const st = STATUS_STYLE[selected.status] || STATUS_STYLE.active

  const tabBtn = (t, lbl) => (
    <button onClick={() => setTab(t)} style={{
      padding:'6px 14px', borderRadius:7, border:'none', fontSize:11, fontWeight: tab===t ? 600 : 400,
      background: tab===t ? '#fff' : 'transparent', color: tab===t ? '#1a2332' : '#6b7f96',
      cursor:'pointer', fontFamily:'inherit', boxShadow: tab===t ? '0 1px 4px rgba(0,0,0,.1)' : 'none',
    }}>{lbl}</button>
  )

  return (
    <div style={{ animation:'fadeUp .3s ease' }}>
      {/* Summary stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
        {[
          { label:'Active Clusters',   val:CLUSTERS.filter(c=>c.status==='active').length,    color:'#e8293a' },
          { label:'Total Cases',       val:CLUSTERS.reduce((s,c)=>s+c.cases,0).toLocaleString(), color:'#e05e10' },
          { label:'Total Deaths',      val:CLUSTERS.reduce((s,c)=>s+c.deaths,0),              color:'#6040a8' },
          { label:'Contacts Traced',   val:CLUSTERS.reduce((s,c)=>s+c.contacts,0).toLocaleString(), color:'#0080aa' },
        ].map(s => (
          <div key={s.label} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'12px 14px' }}>
            <div style={{ fontSize:9, color:'#6b7f96', fontWeight:600, textTransform:'uppercase', letterSpacing:'.5px', fontFamily:'monospace', marginBottom:4 }}>{s.label}</div>
            <div style={{ fontFamily:'monospace', fontSize:24, fontWeight:700, color:s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'320px 1fr', gap:12 }}>
        {/* Cluster list */}
        <div>
          <Card title="Active Clusters" badge={<Badge color="red">{CLUSTERS.filter(c=>c.status==='active').length} Active</Badge>}>
            <div style={{ padding:'6px 8px', maxHeight:520, overflowY:'auto' }}>
              {CLUSTERS.map(c => {
                const cst = STATUS_STYLE[c.status] || STATUS_STYLE.active
                return (
                  <div key={c.id} onClick={() => setSelected(c)}
                    style={{ padding:'10px 10px', borderRadius:8, marginBottom:5, cursor:'pointer', border:`1px solid ${selected.id===c.id ? c.color+'66' : '#e8edf4'}`, background: selected.id===c.id ? c.color+'0a' : '#fff', transition:'all .15s' }}
                    onMouseOver={e => { if (selected.id !== c.id) e.currentTarget.style.background='#f8fafc' }}
                    onMouseOut={e => { if (selected.id !== c.id) e.currentTarget.style.background='#fff' }}
                  >
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:4 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                        <span style={{ width:8, height:8, borderRadius:'50%', background:cst.dot, flexShrink:0, boxShadow:`0 0 5px ${cst.dot}` }}/>
                        <span style={{ fontSize:12, fontWeight:600 }}>{c.disease}</span>
                      </div>
                      <span style={{ fontFamily:'monospace', fontSize:10, fontWeight:700, color:c.color }}>{c.cases}</span>
                    </div>
                    <div style={{ fontSize:10, color:'#6b7f96', paddingLeft:15, marginBottom:3 }}>{c.location}</div>
                    <div style={{ display:'flex', gap:6, paddingLeft:15 }}>
                      <span style={{ fontSize:9, fontFamily:'monospace', color:'#8899aa' }}>R₀ {c.r0}</span>
                      <span style={{ fontSize:9, fontFamily:'monospace', color:'#8899aa' }}>·</span>
                      <span style={{ fontSize:9, padding:'1px 6px', borderRadius:20, background:cst.bg, color:cst.dot, fontWeight:600 }}>{cst.label}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Detail panel */}
        <div>
          {/* Cluster header */}
          <div style={{ background:`linear-gradient(135deg,${selected.color}15,${selected.color}08)`, border:`1px solid ${selected.color}33`, borderRadius:12, padding:'16px 18px', marginBottom:12 }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:10 }}>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, marginBottom:2 }}>{selected.disease}</div>
                <div style={{ fontSize:11, color:'#6b7f96' }}>📍 {selected.location} · ID: {selected.id}</div>
              </div>
              <span style={{ padding:'4px 12px', borderRadius:20, fontSize:10, fontWeight:700, background:st.bg, color:st.dot, border:`1px solid ${st.border}` }}>{st.label}</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:8 }}>
              {[
                { label:'Cases', val:selected.cases, color:selected.color },
                { label:'Deaths', val:selected.deaths, color:'#6040a8' },
                { label:'R₀', val:selected.r0, color:selected.r0>=2?'#e8293a':selected.r0>=1?'#e05e10':'#178a47' },
                { label:'Contacts', val:selected.contacts, color:'#0080aa' },
                { label:'Day', val:`+${daysSince}`, color:'#8899aa' },
              ].map(s => (
                <div key={s.label} style={{ background:'rgba(255,255,255,.6)', borderRadius:8, padding:'8px 10px', textAlign:'center' }}>
                  <div style={{ fontFamily:'monospace', fontSize:18, fontWeight:700, color:s.color }}>{s.val}</div>
                  <div style={{ fontSize:9, color:'#6b7f96', textTransform:'uppercase', letterSpacing:'.4px', fontFamily:'monospace' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Source */}
          <div style={{ padding:'8px 12px', background:'rgba(200,138,0,.06)', border:'1px solid rgba(200,138,0,.2)', borderRadius:7, marginBottom:12, fontSize:11, color:'#996600' }}>
            🔍 <strong>Probable Source:</strong> {selected.source}
          </div>

          {/* Tabs */}
          <div style={{ display:'flex', gap:2, background:'#f1f5f9', padding:3, borderRadius:9, marginBottom:12, width:'fit-content' }}>
            {tabBtn('epi', '📈 Epi Curve')}
            {tabBtn('trace', '🧬 Contact Tracing')}
            {tabBtn('actions', '📋 Actions')}
          </div>

          {/* EPI CURVE */}
          {tab === 'epi' && (
            <Card title={`Epidemic Curve — ${selected.disease}`}>
              <div style={{ padding:'12px 8px 4px' }}>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={curve}>
                    <defs>
                      <linearGradient id="epG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={selected.color} stopOpacity=".25"/>
                        <stop offset="95%" stopColor={selected.color} stopOpacity=".02"/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false}/>
                    <XAxis dataKey="day" tick={{ fill:'#8899aa', fontSize:8 }} tickLine={false} axisLine={false} interval={3}/>
                    <YAxis tick={{ fill:'#8899aa', fontSize:8 }} tickLine={false} axisLine={false}/>
                    <Tooltip contentStyle={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:7, fontSize:11 }}/>
                    <Area type="monotone" dataKey="cases" stroke={selected.color} strokeWidth={2} fill="url(#epG)" name="Cases" dot={false}/>
                  </AreaChart>
                </ResponsiveContainer>
                <div style={{ padding:'8px 8px 4px', fontSize:10, color:'#6b7f96', display:'flex', gap:16, flexWrap:'wrap' }}>
                  <span>R₀ = <strong style={{ color: selected.r0>=2?'#e8293a':selected.r0>=1?'#e05e10':'#178a47' }}>{selected.r0}</strong></span>
                  <span>Started: <strong>{selected.day0}</strong></span>
                  <span>CFR: <strong>{selected.deaths > 0 ? ((selected.deaths/selected.cases)*100).toFixed(1)+'%' : '0.0%'}</strong></span>
                </div>
              </div>
            </Card>
          )}

          {/* CONTACT TRACING */}
          {tab === 'trace' && (
            <Card title="Contact Tracing Tree">
              <div style={{ padding:16 }}>
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {/* Index case */}
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:44, height:44, borderRadius:'50%', background:selected.color, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:11, flexShrink:0 }}>P001</div>
                    <div style={{ flex:1, background:selected.color+'15', border:`1px solid ${selected.color}33`, borderRadius:8, padding:'8px 12px' }}>
                      <div style={{ fontSize:12, fontWeight:700 }}>Index Case (Gen 0)</div>
                      <div style={{ fontSize:10, color:'#6b7f96' }}>1 confirmed case · {selected.day0}</div>
                    </div>
                    <div style={{ fontFamily:'monospace', fontSize:11, color:selected.color, fontWeight:700 }}>1</div>
                  </div>

                  <div style={{ marginLeft:20, borderLeft:`2px dashed ${selected.color}44`, paddingLeft:20, display:'flex', flexDirection:'column', gap:10 }}>
                    {/* Gen 1 */}
                    {[{ id:'P002', cases:8, contacts:22 }, { id:'P003', cases:6, contacts:16 }, { id:'P004', cases:4, contacts:9 }].map(g => (
                      <div key={g.id}>
                        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                          <div style={{ width:36, height:36, borderRadius:'50%', background:'#e05e10', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:10, flexShrink:0 }}>{g.id}</div>
                          <div style={{ flex:1, background:'rgba(220,94,16,.08)', border:'1px solid rgba(220,94,16,.2)', borderRadius:8, padding:'7px 11px' }}>
                            <div style={{ fontSize:11, fontWeight:600 }}>Generation 1 — {g.cases} cases</div>
                            <div style={{ fontSize:9, color:'#6b7f96' }}>{g.contacts} contacts traced</div>
                          </div>
                          <div style={{ fontFamily:'monospace', fontSize:11, color:'#e05e10', fontWeight:700 }}>{g.cases}</div>
                        </div>
                        {/* Gen 2 */}
                        <div style={{ marginLeft:20, borderLeft:'2px dashed rgba(200,138,0,.3)', paddingLeft:20 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                            <div style={{ width:28, height:28, borderRadius:'50%', background:'#c98a00', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:9, flexShrink:0 }}>G2</div>
                            <div style={{ background:'rgba(200,138,0,.08)', border:'1px solid rgba(200,138,0,.2)', borderRadius:6, padding:'5px 9px', flex:1 }}>
                              <div style={{ fontSize:10, fontWeight:600 }}>Gen 2 Cluster — {Math.round(g.cases * 2.4)} cases</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ marginTop:14, padding:'8px 12px', background:'#f8fafc', border:'1px solid #e8edf4', borderRadius:7, fontSize:10, color:'#6b7f96' }}>
                  Total contacts traced: <strong>{selected.contacts}</strong> · Under monitoring: <strong>{Math.round(selected.contacts * 0.4)}</strong> · Cleared: <strong>{Math.round(selected.contacts * 0.6)}</strong>
                </div>
              </div>
            </Card>
          )}

          {/* ACTIONS */}
          {tab === 'actions' && (
            <Card title="Response Actions">
              <div style={{ padding:14 }}>
                {[
                  { done:true,  action:'Index case identified and isolated',    time:selected.day0,    who:'Field team' },
                  { done:true,  action:'Contact tracing initiated',              time:'+1 day',          who:'Epidemiology unit' },
                  { done:true,  action:'Environmental investigation completed',  time:'+2 days',         who:'Env. Health team' },
                  { done:true,  action:'Laboratory confirmation received',        time:'+3 days',         who:'Reference lab' },
                  { done:selected.status!=='active', action:'Containment measures implemented', time:'+4 days', who:'District CMO' },
                  { done:selected.status==='resolved', action:'Outbreak declared over',          time:'TBD',    who:'State Health Dept' },
                ].map((item, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'9px 0', borderBottom:'1px solid #f1f5f9' }}>
                    <div style={{ width:22, height:22, borderRadius:'50%', background: item.done ? 'rgba(23,138,71,.15)' : 'rgba(200,138,0,.1)', border:`1px solid ${item.done?'rgba(23,138,71,.3)':'rgba(200,138,0,.2)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, flexShrink:0 }}>
                      {item.done ? '✓' : '○'}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:12, fontWeight: item.done ? 500 : 400, color: item.done ? '#1a2332' : '#8899aa', marginBottom:2 }}>{item.action}</div>
                      <div style={{ fontSize:9, color:'#8899aa', fontFamily:'monospace' }}>{item.time} · {item.who}</div>
                    </div>
                    <Badge color={item.done ? 'green' : 'yellow'}>{item.done ? 'Done' : 'Pending'}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
