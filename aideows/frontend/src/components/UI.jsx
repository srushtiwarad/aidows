export function Badge({ color = 'muted', children, style }) {
  const colors = {
    red:    { bg: 'rgba(220,40,55,.15)',    color: '#cc2233' },
    orange: { bg: 'rgba(220,94,16,.14)',    color: '#c04800' },
    yellow: { bg: 'rgba(200,138,0,.15)',    color: '#996600' },
    green:  { bg: 'rgba(23,138,71,.13)',    color: '#156838' },
    blue:   { bg: 'rgba(16,112,221,.12)',   color: '#0055bb' },
    cyan:   { bg: 'rgba(0,128,170,.12)',    color: '#0080aa' },
    purple: { bg: 'rgba(96,64,168,.12)',    color: '#5030a0' },
    new:    { bg: 'rgba(46,213,115,.15)',   color: '#1a7a3d' },
    muted:  { bg: 'rgba(107,127,150,.12)', color: '#6b7f96' },
  }
  const c = colors[color] || colors.muted
  return (
    <span style={{ background:c.bg, color:c.color, padding:'2px 7px', borderRadius:20, fontSize:9, fontWeight:700, fontFamily:'monospace', letterSpacing:'.3px', whiteSpace:'nowrap', ...style }}>{children}</span>
  )
}

export function Card({ title, badge, action, children, style }) {
  return (
    <div style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, overflow:'hidden', ...style }}>
      {title && (
        <div style={{ padding:'10px 14px', borderBottom:'1px solid #d1dce8', display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontFamily:"'Syne',sans-serif", fontSize:12, fontWeight:700, flex:1 }}>{title}</span>
          {badge}{action}
        </div>
      )}
      {children}
    </div>
  )
}

export function StatCard({ label, value, delta, deltaUp, color, icon, ac }) {
  return (
    <div style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'14px 16px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:color, borderRadius:'10px 10px 0 0' }}/>
      {ac && <div style={{ position:'absolute', top:0, right:0, width:80, height:80, borderRadius:'50%', background:ac, transform:'translate(20px,-20px)' }}/>}
      <div style={{ fontSize:9, fontWeight:600, color:'#8899aa', textTransform:'uppercase', letterSpacing:'.8px', fontFamily:'monospace', marginBottom:8, display:'flex', alignItems:'center', gap:5 }}>
        {icon && <span style={{ fontSize:13 }}>{icon}</span>}{label}
      </div>
      <div style={{ fontFamily:'monospace', fontSize:26, fontWeight:700, color, lineHeight:1, marginBottom:5 }}>{value}</div>
      {delta && <div style={{ fontSize:10, color:deltaUp===null?'#6b7f96':deltaUp?'#178a47':'#cc2233', fontFamily:'monospace' }}>{delta}</div>}
    </div>
  )
}

export function Skel({ h: height = 12, w = '100%', mb = 0 }) {
  return <div className="skel" style={{ height, width:w, marginBottom:mb }}/>
}

export function Toast({ msg, visible }) {
  if (!visible) return null
  return (
    <div style={{ position:'fixed', bottom:72, left:'50%', transform:'translateX(-50%)', background:'#1a2332', color:'#fff', borderRadius:9, padding:'9px 18px', fontSize:12, fontWeight:500, boxShadow:'0 4px 20px rgba(0,0,0,.2)', zIndex:9000, animation:'fadeUp .22s ease', whiteSpace:'nowrap', maxWidth:380, textAlign:'center' }}>{msg}</div>
  )
}

export function rclr(sc) {
  if (sc >= 85) return '#ff4757'
  if (sc >= 65) return '#ff7c2a'
  if (sc >= 40) return '#c98a00'
  return '#178a47'
}

export const S_INP = {
  width:'100%', background:'#f8fafc', border:'1px solid #d1dce8',
  borderRadius:7, color:'#1a2332', fontSize:12, padding:'8px 10px',
  outline:'none', transition:'border-color .15s',
}
