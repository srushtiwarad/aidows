import { useState } from 'react'
import { Badge, rclr } from '../components/UI'
import { alerts as alertsApi } from '../utils/api'

export default function AlertsPage({ alerts, onAck, onToast }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.lv === filter)

  async function doAck(id) {
    try { await alertsApi.ack(id); onAck(id); onToast('✓ Alert acknowledged') }
    catch (e) { onToast('⚠ ' + e.message) }
  }

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 14 }}>
        {[['red','🔴','Red'],['orange','🟠','Orange'],['yellow','🟡','Yellow']].map(([lv,ico,lbl]) => (
          <div key={lv} style={{ background:'#fff', border:`1px solid ${lv==='red'?'rgba(220,40,55,.25)':lv==='orange'?'rgba(220,80,15,.25)':'rgba(200,138,0,.22)'}`, borderRadius:10, padding:'12px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:36, height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, background:lv==='red'?'rgba(220,40,55,.15)':lv==='orange'?'rgba(220,80,15,.15)':'rgba(200,138,0,.14)' }}>{ico}</div>
            <div>
              <div style={{ fontSize:22, fontWeight:700, fontFamily:'monospace', color:lv==='red'?'#ff4757':lv==='orange'?'#ff7c2a':'#c98a00' }}>{alerts.filter(a=>a.lv===lv&&!a.ack).length}</div>
              <div style={{ fontSize:10, color:'#6b7f96' }}>{lbl} Alerts</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        {['all','red','orange','yellow'].map(f => (
          <button key={f} onClick={()=>setFilter(f)} style={{ padding:'4px 14px', borderRadius:20, fontSize:10, fontWeight:600, cursor:'pointer', fontFamily:'inherit', border:`1px solid ${filter===f?'#0080aa':'#d1dce8'}`, background:filter===f?'rgba(0,128,170,.1)':'transparent', color:filter===f?'#0080aa':'#6b7f96' }}>
            {f==='all'?`All (${alerts.length})`:f==='red'?'🔴 Red':f==='orange'?'🟠 Orange':'🟡 Yellow'}
          </button>
        ))}
        <span style={{ marginLeft:'auto', fontSize:10, color:'#6b7f96', fontFamily:'monospace' }}>{alerts.filter(a=>!a.ack).length} unacknowledged</span>
      </div>
      {filtered.map(a => (
        <div key={a.id} style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'11px 13px', borderRadius:8, marginBottom:8, background:a.lv==='red'?'rgba(220,40,55,.06)':a.lv==='orange'?'rgba(220,80,15,.06)':'rgba(200,138,0,.06)', border:`1px solid ${a.lv==='red'?'rgba(220,40,55,.25)':a.lv==='orange'?'rgba(220,80,15,.25)':'rgba(200,138,0,.22)'}`, opacity:a.ack?.5:1, transition:'transform .15s', cursor:'pointer' }}
          onMouseOver={e=>e.currentTarget.style.transform='translateX(2px)'} onMouseOut={e=>e.currentTarget.style.transform='translateX(0)'}>
          <span style={{ width:9, height:9, borderRadius:'50%', background:rclr(a.sc), boxShadow:`0 0 8px ${rclr(a.sc)}`, flexShrink:0, marginTop:4, animation:a.ack?'none':'pulse 1.8s infinite' }}/>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:2 }}>
              <span style={{ fontSize:12, fontWeight:600 }}>{a.dis}</span>
              <Badge color={a.lv}>{a.lv.toUpperCase()}</Badge>
              {a.auto&&<Badge color="purple">AUTO</Badge>}
              {a.ack&&<Badge color="green">ACK</Badge>}
            </div>
            <div style={{ fontSize:10, color:'#6b7f96', marginBottom:3 }}>{a.zone}</div>
            <div style={{ fontSize:10, color:'#8899aa' }}>{a.msg}</div>
          </div>
          <div style={{ textAlign:'right', flexShrink:0 }}>
            <div style={{ fontFamily:'monospace', fontSize:18, fontWeight:700, color:rclr(a.sc), marginBottom:3 }}>{a.sc}</div>
            <div style={{ fontSize:9, color:'#8899aa', marginBottom:5 }}>{a.cases} cases · {a.t}</div>
            {!a.ack&&<button onClick={()=>doAck(a.id)} style={{ padding:'4px 10px', borderRadius:6, border:'1px solid rgba(0,128,170,.25)', background:'rgba(0,128,170,.06)', color:'#0080aa', fontSize:9, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>✓ Ack</button>}
          </div>
        </div>
      ))}
      {filtered.length===0&&<div style={{ padding:'40px 0', textAlign:'center', color:'#8899aa', fontSize:12 }}><div style={{ fontSize:32, opacity:.3, marginBottom:10 }}>✅</div>No alerts for this filter</div>}
    </div>
  )
}
