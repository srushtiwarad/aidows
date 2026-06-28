import { useState } from 'react'
import { Card, Badge, StatCard } from '../components/UI'

const WORLD_ZONES = [
  { n:'DR Congo',      lat:-4,  lng:24,  r:92, d:'Ebola/Malaria',       reg:'Africa'   },
  { n:'Nigeria',       lat:10,  lng:8,   r:85, d:'Cholera/Polio',       reg:'Africa'   },
  { n:'South Sudan',   lat:7,   lng:31,  r:88, d:'Malaria/Cholera',     reg:'Africa'   },
  { n:'Cameroon',      lat:4,   lng:12,  r:76, d:'Monkeypox/Cholera',   reg:'Africa'   },
  { n:'Mozambique',    lat:-18, lng:35,  r:71, d:'Cholera/Malaria',     reg:'Africa'   },
  { n:'Ghana',         lat:8,   lng:-1,  r:58, d:'Meningitis/Yellow Fever', reg:'Africa'},
  { n:'South Africa',  lat:-30, lng:26,  r:52, d:'TB/HIV',              reg:'Africa'   },
  { n:'India',         lat:22,  lng:79,  r:74, d:'Dengue/Nipah',        reg:'Asia'     },
  { n:'Bangladesh',    lat:24,  lng:90,  r:68, d:'Dengue/Cholera',      reg:'Asia'     },
  { n:'Pakistan',      lat:31,  lng:69,  r:72, d:'Polio/Dengue',        reg:'Asia'     },
  { n:'Indonesia',     lat:-3,  lng:118, r:62, d:'Dengue/TB',           reg:'Asia'     },
  { n:'Philippines',   lat:13,  lng:122, r:60, d:'Dengue/Leptospirosis',reg:'Asia'     },
  { n:'China',         lat:36,  lng:104, r:45, d:'H5N1/COVID variants', reg:'Asia'     },
  { n:'Myanmar',       lat:17,  lng:96,  r:65, d:'Malaria/Dengue',      reg:'Asia'     },
  { n:'Afghanistan',   lat:34,  lng:67,  r:78, d:'Polio/Measles',       reg:'Asia'     },
  { n:'Brazil',        lat:-10, lng:-53, r:63, d:'Dengue/Yellow Fever', reg:'Americas' },
  { n:'Colombia',      lat:4,   lng:-73, r:55, d:'Dengue/Malaria',      reg:'Americas' },
  { n:'Haiti',         lat:19,  lng:-73, r:82, d:'Cholera/Malaria',     reg:'Americas' },
  { n:'Venezuela',     lat:8,   lng:-65, r:70, d:'Malaria/Measles',     reg:'Americas' },
  { n:'United States', lat:38,  lng:-97, r:32, d:'H5N1/West Nile',      reg:'Americas' },
  { n:'Ukraine',       lat:49,  lng:32,  r:48, d:'Conflict/Polio',      reg:'Europe'   },
  { n:'Turkey',        lat:39,  lng:35,  r:42, d:'Brucellosis/Crimean HF', reg:'Europe'},
  { n:'Australia',     lat:-27, lng:133, r:28, d:'Murray Valley Enceph.',reg:'Oceania'  },
  { n:'Papua New Guinea',lat:-6,lng:147, r:58, d:'Malaria/Polio',       reg:'Oceania'  },
  { n:'Yemen',         lat:16,  lng:48,  r:89, d:'Cholera/COVID',       reg:'Asia'     },
]

function toSVG(lat, lng) {
  return { x: Math.round((lng + 180) / 360 * 800), y: Math.round((90 - lat) / 180 * 400) }
}

function rclr(sc) {
  if (sc >= 85) return '#e8293a'
  if (sc >= 65) return '#e05e10'
  if (sc >= 40) return '#c98a00'
  return '#178a47'
}

const REGIONS = ['All','Africa','Asia','Americas','Europe','Oceania']

export default function MapPage() {
  const [tip, setTip] = useState(null)
  const [filterReg, setFilterReg] = useState('All')

  const sorted = [...WORLD_ZONES].sort((a, b) => b.r - a.r)

  return (
    <div style={{ animation:'fadeUp .3s ease' }}>
      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:12 }}>
        {[
          { label:'Critical (≥85)', val:WORLD_ZONES.filter(z=>z.r>=85).length, color:'#e8293a', bg:'rgba(220,40,55,.08)' },
          { label:'High (65–84)',   val:WORLD_ZONES.filter(z=>z.r>=65&&z.r<85).length, color:'#e05e10', bg:'rgba(220,94,16,.08)' },
          { label:'Moderate',       val:WORLD_ZONES.filter(z=>z.r>=40&&z.r<65).length, color:'#c98a00', bg:'rgba(200,138,0,.08)' },
          { label:'Zones Monitored',val:WORLD_ZONES.length, color:'#0080aa', bg:'rgba(0,128,170,.08)' },
        ].map(s => (
          <div key={s.label} style={{ background:'#fff', border:'1px solid #d1dce8', borderRadius:10, padding:'10px 14px', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:0, right:0, width:50, height:50, background:`radial-gradient(circle at 100% 0%,${s.bg},transparent 70%)` }}/>
            <div style={{ fontSize:9, color:'#6b7f96', fontWeight:600, textTransform:'uppercase', letterSpacing:'.5px', fontFamily:'monospace', marginBottom:4 }}>{s.label}</div>
            <div style={{ fontFamily:'monospace', fontSize:24, fontWeight:700, color:s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:12 }}>
        {/* SVG Map */}
        <Card title="Global Disease Risk Map" badge={<Badge color="red">● Live · {WORLD_ZONES.length} Zones</Badge>}>
          <div style={{ padding:'10px 12px 4px' }}>
            {/* Region filter */}
            <div style={{ display:'flex', gap:5, marginBottom:8, flexWrap:'wrap' }}>
              {REGIONS.map(r => (
                <button key={r} onClick={() => setFilterReg(r)} style={{
                  padding:'3px 10px', borderRadius:20, fontSize:9, fontWeight:600, cursor:'pointer', fontFamily:'inherit',
                  border:`1px solid ${filterReg===r?'#0080aa':'#d1dce8'}`,
                  background:filterReg===r?'rgba(0,128,170,.1)':'transparent',
                  color:filterReg===r?'#0080aa':'#6b7f96',
                }}>{r}</button>
              ))}
            </div>

            <div style={{ background:'#eaf1f8', borderRadius:10, overflow:'hidden', position:'relative', border:'1px solid #d1dce8' }}>
              <svg width="100%" viewBox="0 0 800 400" style={{ display:'block' }}>
                {/* Ocean */}
                <rect x={0} y={0} width={800} height={400} fill="#deeaf6"/>
                {/* Grid */}
                {Array.from({length:11},(_,i) => <line key={`v${i}`} x1={(i+1)*800/12} y1={0} x2={(i+1)*800/12} y2={400} stroke="rgba(0,80,140,.07)" strokeWidth="0.5"/>)}
                {Array.from({length:7},(_,i) => <line key={`h${i}`} x1={0} y1={(i+1)*400/8} x2={800} y2={(i+1)*400/8} stroke="rgba(0,80,140,.07)" strokeWidth="0.5"/>)}
                {/* Continent blobs */}
                {/* Africa */}
                <path d="M380,140 L420,135 L445,145 L455,165 L460,190 L458,215 L450,240 L440,260 L425,275 L408,282 L390,280 L372,273 L358,258 L349,238 L345,215 L347,190 L352,168 L362,150 Z" fill="#d4e4c8" stroke="rgba(0,80,140,.15)" strokeWidth="0.8"/>
                {/* Europe */}
                <path d="M360,60 L390,55 L415,58 L430,70 L435,85 L428,100 L415,110 L400,115 L380,118 L360,115 L345,105 L340,90 L345,75 Z" fill="#d4e4c8" stroke="rgba(0,80,140,.15)" strokeWidth="0.8"/>
                {/* Asia */}
                <path d="M430,55 L510,45 L570,52 L620,65 L650,85 L660,110 L655,140 L640,165 L615,180 L590,185 L560,188 L530,183 L505,175 L480,165 L460,150 L445,135 L435,115 L432,90 Z" fill="#d4e4c8" stroke="rgba(0,80,140,.15)" strokeWidth="0.8"/>
                {/* Americas */}
                <path d="M100,55 L145,50 L175,60 L190,80 L195,108 L188,135 L175,155 L160,170 L148,190 L145,215 L150,242 L160,268 L155,290 L140,305 L118,308 L100,300 L85,280 L78,255 L80,228 L88,200 L92,170 L88,145 L82,118 L83,88 L90,68 Z" fill="#d4e4c8" stroke="rgba(0,80,140,.15)" strokeWidth="0.8"/>
                {/* Australia */}
                <path d="M598,245 L640,240 L665,248 L672,265 L668,282 L650,292 L625,295 L602,288 L590,270 L592,255 Z" fill="#d4e4c8" stroke="rgba(0,80,140,.15)" strokeWidth="0.8"/>
                {/* Equator */}
                <line x1={0} y1={200} x2={800} y2={200} stroke="rgba(0,80,140,.15)" strokeWidth="0.5" strokeDasharray="4 4"/>
                <text x={4} y={198} fill="rgba(0,80,140,.3)" fontSize="7" fontFamily="monospace">EQ</text>

                {/* Risk dots */}
                {WORLD_ZONES.map(z => {
                  const pos = toSVG(z.lat, z.lng)
                  const col = rclr(z.r)
                  const sz = 5 + Math.round(z.r / 18)
                  const isH = tip?.n === z.n
                  const inFilter = filterReg === 'All' || z.reg === filterReg
                  return (
                    <g key={z.n}
                      onMouseEnter={() => setTip(z)}
                      onMouseLeave={() => setTip(null)}
                      style={{ cursor:'pointer', opacity: inFilter ? 1 : .15, transition:'opacity .2s' }}
                    >
                      <circle cx={pos.x} cy={pos.y} r={sz+6} fill={col} opacity={isH ? .25 : .08}/>
                      <circle cx={pos.x} cy={pos.y} r={isH ? sz+2 : sz} fill={col} opacity={isH ? 1 : .85}
                        stroke={isH ? '#fff' : 'rgba(255,255,255,.5)'} strokeWidth={isH ? 1.5 : 0.8}/>
                      <text x={pos.x} y={pos.y+2.5} fill="#fff" fontSize="5.5" fontWeight="700" textAnchor="middle" pointerEvents="none">{z.r}</text>
                    </g>
                  )
                })}

                {/* Tooltip */}
                {tip && (() => {
                  const pos = toSVG(tip.lat, tip.lng)
                  const tx = pos.x + 10 > 660 ? pos.x - 145 : pos.x + 10
                  const ty = pos.y - 35 < 10 ? pos.y + 10 : pos.y - 35
                  return (
                    <g>
                      <rect x={tx} y={ty} width={138} height={56} rx="6" fill="#fff" stroke="#d1dce8" strokeWidth="1" filter="drop-shadow(0 2px 6px rgba(0,0,0,.12))"/>
                      <text x={tx+8} y={ty+15} fill="#1a2332" fontSize="10" fontWeight="700" fontFamily="IBM Plex Sans,sans-serif">{tip.n}</text>
                      <text x={tx+8} y={ty+27} fill="#6b7f96" fontSize="8" fontFamily="monospace">{tip.d}</text>
                      <text x={tx+8} y={ty+42} fill={rclr(tip.r)} fontSize="10" fontWeight="700" fontFamily="monospace">Risk: {tip.r}/100 · {tip.reg}</text>
                    </g>
                  )
                })()}
              </svg>

              {/* Legend */}
              <div style={{ display:'flex', gap:12, padding:'6px 10px', background:'rgba(255,255,255,.85)', borderTop:'1px solid #d1dce8', flexWrap:'wrap' }}>
                {[['≥85 Critical','#e8293a'],['65–84 High','#e05e10'],['40–64 Moderate','#c98a00'],['<40 Low','#178a47']].map(([lbl,col]) => (
                  <span key={lbl} style={{ display:'flex', alignItems:'center', gap:4, fontSize:9, fontFamily:'monospace' }}>
                    <span style={{ width:10, height:10, borderRadius:'50%', background:col, display:'inline-block' }}/>{lbl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          <Card title="Top Risk Zones" badge={<Badge color="red">{sorted.filter(z=>z.r>=85).length} Critical</Badge>}>
            <div style={{ padding:'8px 10px', maxHeight:290, overflowY:'auto' }}>
              {sorted.map((z, i) => (
                <div key={z.n}
                  onMouseEnter={() => setTip(z)}
                  onMouseLeave={() => setTip(null)}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 9px', background: tip?.n===z.n ? '#f0f7fc' : '#fff', border:'1px solid #d1dce8', borderRadius:7, marginBottom:4, cursor:'pointer', transition:'all .12s' }}
                >
                  <span style={{ width:18, height:18, borderRadius:'50%', background:rclr(z.r), display:'flex', alignItems:'center', justifyContent:'center', fontSize:7, fontWeight:700, color:'#fff', flexShrink:0 }}>{i+1}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:11, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{z.n}</div>
                    <div style={{ fontSize:9, color:'#6b7f96', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{z.d}</div>
                  </div>
                  <div style={{ flexShrink:0, textAlign:'right' }}>
                    <div style={{ fontFamily:'monospace', fontSize:12, fontWeight:700, color:rclr(z.r) }}>{z.r}</div>
                    <div style={{ height:3, width:32, background:'#f1f5f9', borderRadius:2, overflow:'hidden', marginTop:2 }}>
                      <div style={{ height:'100%', width:z.r+'%', background:rclr(z.r), borderRadius:2 }}/>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="By Region">
            <div style={{ padding:'8px 14px 12px' }}>
              {['Africa','Asia','Americas','Europe','Oceania'].map(r => {
                const zones = WORLD_ZONES.filter(z => z.reg === r)
                if (!zones.length) return null
                const avg = Math.round(zones.reduce((s,z) => s+z.r, 0) / zones.length)
                const col = {'Africa':'#e8293a','Asia':'#e05e10','Americas':'#0080aa','Europe':'#178a47','Oceania':'#6040a8'}[r]
                return (
                  <div key={r} style={{ marginBottom:9 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:3 }}>
                      <span>{r} <span style={{ color:'#8899aa', fontSize:9 }}>({zones.length})</span></span>
                      <span style={{ fontFamily:'monospace', color:rclr(avg), fontWeight:600 }}>{avg}</span>
                    </div>
                    <div style={{ height:6, background:'#f1f5f9', borderRadius:3, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:avg+'%', background:col, borderRadius:3, transition:'width .8s ease' }}/>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
