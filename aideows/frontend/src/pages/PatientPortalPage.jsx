import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Badge, Card } from '../components/UI'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const HISTORY = [
  { id:'V001', date:'2025-01-10', type:'Symptom Check', result:'Dengue Fever (72%)',  status:'completed', dr:'Dr. Priya Sharma', notes:'Rest, Paracetamol, monitor platelets. Follow-up in 3 days.' },
  { id:'V002', date:'2025-01-05', type:'Consultation',  result:'Viral Fever',         status:'completed', dr:'Dr. Sanjay Gupta',  notes:'Supportive care. CBC ordered. No alarming findings.' },
  { id:'V003', date:'2024-12-22', type:'Symptom Check', result:'Common Cold',         status:'completed', dr:'Self-assessment',   notes:'Mild symptoms. No prescription required.' },
  { id:'V004', date:'2024-12-10', type:'Vaccination',   result:'COVID-19 Booster',   status:'completed', dr:'PHC Koramangala',   notes:'3rd dose Covaxin administered. Next due: 2025-12-10.' },
  { id:'V005', date:'2024-11-18', type:'Consultation',  result:'Typhoid Fever',       status:'completed', dr:'Dr. Anjali Singh',  notes:'Azithromycin 500mg OD × 7 days. Full recovery confirmed.' },
]

const VITALS = [
  { date:'10 Jan', temp:38.4, spo2:97, pulse:88 },
  { date:'05 Jan', temp:37.8, spo2:98, pulse:82 },
  { date:'22 Dec', temp:37.2, spo2:99, pulse:76 },
  { date:'18 Nov', temp:38.9, spo2:96, pulse:94 },
]

const VAX_SCHEDULE = [
  { vaccine:'COVID-19 Booster',     due:'2025-12-10', status:'upcoming',  type:'Booster',  icon:'💉' },
  { vaccine:'Influenza (Annual)',    due:'2025-10-01', status:'upcoming',  type:'Annual',   icon:'💉' },
  { vaccine:'Hepatitis B (Dose 3)', due:'2025-03-15', status:'due_soon',  type:'Primary',  icon:'⚠️' },
  { vaccine:'Typhoid Booster',      due:'2025-06-22', status:'upcoming',  type:'Booster',  icon:'💉' },
  { vaccine:'Tetanus (Td)',         due:'2025-08-14', status:'upcoming',  type:'Booster',  icon:'💉' },
]

const TIPS = [
  { icon:'💧', title:'Hydration',          tip:'Drink at least 8 glasses of water daily. Avoid untreated water sources.' },
  { icon:'🦟', title:'Mosquito Protection',tip:'Use DEET repellent and sleep under insecticide-treated nets during dengue season.' },
  { icon:'🧼', title:'Hand Hygiene',       tip:'Wash hands for ≥20 seconds before meals and after using the toilet.' },
  { icon:'🍎', title:'Nutrition',          tip:'Eat fresh fruits and cooked vegetables. Avoid raw street food during outbreak periods.' },
  { icon:'😷', title:'Respiratory',        tip:'Wear a mask in crowded indoor spaces. Ensure good ventilation at home.' },
  { icon:'💉', title:'Vaccination',        tip:'Stay up to date with your vaccination schedule. Check the Upcoming tab for due dates.' },
]

export default function PatientPortalPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('history')

  const tabStyle = (t) => ({
    padding:'7px 18px', borderRadius:7, border:'none',
    background: tab===t ? '#fff' : 'transparent',
    color: tab===t ? '#1a2332' : '#6b7f96',
    fontSize:12, fontWeight: tab===t ? 600 : 400,
    cursor:'pointer', fontFamily:'inherit',
    boxShadow: tab===t ? '0 1px 4px rgba(0,0,0,.1)' : 'none',
    transition:'all .15s',
  })

  return (
    <div style={{ animation:'fadeUp .3s ease' }}>
      {/* Profile hero */}
      <div style={{ background:'linear-gradient(135deg,#0080aa,#006b8f)', borderRadius:14, padding:'20px 24px', marginBottom:16, display:'flex', alignItems:'center', gap:18, boxShadow:'0 4px 18px rgba(0,128,170,.2)' }}>
        <div style={{ width:64, height:64, borderRadius:16, background: user?.color || '#0080aa', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:700, color:'#fff', flexShrink:0 }}>
          {user?.avatar || '👤'}
        </div>
        <div style={{ flex:1, color:'#fff' }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, marginBottom:3 }}>{user?.name || 'Patient'}</div>
          <div style={{ fontSize:11, opacity:.85, marginBottom:8, fontFamily:'monospace' }}>Patient · AIDEOWS ID: {user?.id?.toUpperCase() || 'ANON'}</div>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            {[{ label:'Consultations', val:'5' },{ label:'Vaccinations', val:'4 up to date' },{ label:'Upcoming', val:'1 due soon' }].map(s => (
              <div key={s.label} style={{ background:'rgba(255,255,255,.15)', padding:'5px 12px', borderRadius:8 }}>
                <div style={{ fontSize:14, fontWeight:700 }}>{s.val}</div>
                <div style={{ fontSize:9, opacity:.8, fontFamily:'monospace', textTransform:'uppercase', letterSpacing:'.4px' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign:'right', color:'rgba(255,255,255,.7)', fontSize:10, fontFamily:'monospace' }}>
          <div>Last visit: 10 Jan 2025</div>
          <div>Blood Group: B+</div>
          <div style={{ marginTop:4, padding:'3px 10px', background:'rgba(255,255,255,.15)', borderRadius:20, fontSize:9 }}>● Active Patient</div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display:'flex', gap:2, marginBottom:16, background:'#f1f5f9', padding:4, borderRadius:10, width:'fit-content' }}>
        {[{ id:'history', lbl:'🗂 Health History' },{ id:'vitals', lbl:'📊 Vitals' },{ id:'vaccines', lbl:'💉 My Vaccines' },{ id:'tips', lbl:'🛡 Health Tips' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={tabStyle(t.id)}>{t.lbl}</button>
        ))}
      </div>

      {/* HISTORY */}
      {tab === 'history' && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:14 }}>
            {[{ label:'Total Consultations', val:'5', color:'#0080aa', icon:'🩺' },{ label:'Active Cases', val:'1', color:'#e8293a', icon:'🔴' },{ label:'Vaccinations Done', val:'4', color:'#178a47', icon:'💉' },{ label:'Health Score', val:'82/100', color:'#c98a00', icon:'⭐' }].map(s => (
              <div key={s.label} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ fontSize:24 }}>{s.icon}</div>
                <div>
                  <div style={{ fontFamily:'monospace', fontSize:20, fontWeight:600, color:s.color }}>{s.val}</div>
                  <div style={{ fontSize:10, color:'#6b7f96' }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <Card title="Consultation History" badge={<span style={{ fontSize:10, color:'#6b7f96', fontFamily:'monospace' }}>{HISTORY.length} records</span>}>
            {HISTORY.map(v => {
              const typeColor = { Consultation:'#0080aa', 'Symptom Check':'#e05e10', Vaccination:'#178a47' }[v.type] || '#6b7f96'
              return (
                <div key={v.id} style={{ padding:'12px 15px', borderBottom:'1px solid #f1f5f9', display:'flex', alignItems:'flex-start', gap:12, transition:'background .12s' }}
                  onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ width:38, height:38, borderRadius:9, background:typeColor+'18', border:`1px solid ${typeColor}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
                    {v.type === 'Vaccination' ? '💉' : v.type === 'Consultation' ? '🩺' : '⬡'}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
                      <span style={{ fontSize:12, fontWeight:600 }}>{v.result}</span>
                      <span style={{ padding:'1px 8px', borderRadius:20, fontSize:9, fontWeight:600, background:typeColor+'18', color:typeColor }}>{v.type}</span>
                    </div>
                    <div style={{ fontSize:10, color:'#6b7f96', marginBottom:3 }}>{v.dr} · {v.date}</div>
                    <div style={{ fontSize:11, color:'#1a2332', background:'#f8fafc', padding:'6px 10px', borderRadius:6, borderLeft:`3px solid ${typeColor}` }}>{v.notes}</div>
                  </div>
                  <Badge color="green">{v.status}</Badge>
                </div>
              )
            })}
          </Card>
        </div>
      )}

      {/* VITALS */}
      {tab === 'vitals' && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:14 }}>
            {[['Avg Temp','38.1°C','#e05e10'],['Avg SpO2','97.5%','#178a47'],['Avg BP','119/77','#0080aa'],['Avg Pulse','85 bpm','#6040a8']].map(([lbl,val,col]) => (
              <div key={lbl} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'12px 14px' }}>
                <div style={{ fontSize:9, color:'#6b7f96', fontWeight:600, textTransform:'uppercase', letterSpacing:'.5px', marginBottom:6, fontFamily:'monospace' }}>{lbl}</div>
                <div style={{ fontFamily:'monospace', fontSize:22, fontWeight:600, color:col }}>{val}</div>
              </div>
            ))}
          </div>
          <Card title="Temperature Trend" style={{ marginBottom:12 }}>
            <div style={{ padding:'12px 8px 4px' }}>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={VITALS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,60,120,.06)" vertical={false}/>
                  <XAxis dataKey="date" tick={{ fill:'#8899aa', fontSize:9 }} tickLine={false} axisLine={false}/>
                  <YAxis domain={[36, 40]} tick={{ fill:'#8899aa', fontSize:8 }} tickLine={false} axisLine={false}/>
                  <Tooltip contentStyle={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:7, fontSize:11 }}/>
                  <Line type="monotone" dataKey="temp" stroke="#e05e10" strokeWidth={2} dot={{ fill:'#e05e10', r:4 }} name="Temp °C"/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card title="Vitals History">
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
              <thead><tr>{['Date','Temp °C','SpO2 %','Pulse bpm'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'7px 14px', fontSize:9, fontWeight:600, color:'#8899aa', textTransform:'uppercase', letterSpacing:'.5px', borderBottom:'1px solid #d1dce8', fontFamily:'monospace' }}>{h}</th>
              ))}</tr></thead>
              <tbody>{VITALS.map((v,i) => (
                <tr key={i} onMouseOver={e=>e.currentTarget.style.background='#f8fafc'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'9px 14px', fontFamily:'monospace' }}>{v.date}</td>
                  <td style={{ padding:'9px 14px', fontFamily:'monospace', color: v.temp >= 38 ? '#e05e10' : '#178a47', fontWeight:600 }}>{v.temp}</td>
                  <td style={{ padding:'9px 14px', fontFamily:'monospace', color: v.spo2 < 95 ? '#e8293a' : '#178a47', fontWeight:600 }}>{v.spo2}</td>
                  <td style={{ padding:'9px 14px', fontFamily:'monospace' }}>{v.pulse}</td>
                </tr>
              ))}</tbody>
            </table>
          </Card>
        </div>
      )}

      {/* VACCINES */}
      {tab === 'vaccines' && (
        <div>
          <Card title="Upcoming Vaccination Schedule" style={{ marginBottom:12 }}>
            {VAX_SCHEDULE.map((v, i) => {
              const isSoon = v.status === 'due_soon'
              return (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderBottom:'1px solid #f1f5f9' }}>
                  <div style={{ width:36, height:36, borderRadius:9, background: isSoon ? 'rgba(220,40,55,.1)' : 'rgba(0,128,170,.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>{v.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12, fontWeight:600, marginBottom:2 }}>{v.vaccine}</div>
                    <div style={{ fontSize:10, color:'#6b7f96', fontFamily:'monospace' }}>Due: {v.due} · {v.type}</div>
                  </div>
                  <Badge color={isSoon ? 'red' : 'cyan'}>{isSoon ? '⚠ Due Soon' : 'Upcoming'}</Badge>
                </div>
              )
            })}
          </Card>
        </div>
      )}

      {/* TIPS */}
      {tab === 'tips' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:12 }}>
          {TIPS.map(t => (
            <div key={t.title} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                <div style={{ width:36, height:36, borderRadius:9, background:'rgba(0,128,170,.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>{t.icon}</div>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:13, fontWeight:700 }}>{t.title}</div>
              </div>
              <div style={{ fontSize:11, color:'#6b7f96', lineHeight:1.65 }}>{t.tip}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
