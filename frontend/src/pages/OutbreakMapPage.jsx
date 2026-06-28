import { useState, useEffect } from 'react'
import { Card, Badge, StatCard } from '../components/UI'
import { data as dataApi } from '../utils/api'

// Simple SVG path of India boundary (approximate) for visual effect
const INDIA_SVG = "M46 0C49 8 50 12 55 18C59 23 68 22 75 25C80 27 82 29 86 35C89 39 96 38 100 45C99 50 93 54 90 60C85 68 86 78 84 88C82 98 78 105 76 115C74 125 70 135 65 145C60 155 58 165 52 175C48 181 44 185 38 182C35 180 32 175 30 170C28 162 25 155 22 148C18 138 16 128 12 118C5 100 0 80 0 60C0 40 8 20 20 10C28 3 36 2 46 0Z";

export default function OutbreakMapPage({ onToast }) {
  const [outbreaks, setOutbreaks] = useState([])
  const [loading, setLoading] = useState(true)
  const [hoveredOB, setHoveredOB] = useState(null)
  
  useEffect(() => {
    dataApi.outbreaks()
      .then(d => setOutbreaks(d.outbreaks))
      .catch(err => { if(onToast) onToast('Error loading map data: ' + err.message) })
      .finally(() => setLoading(false))
  }, [])

  // Map lat/lng to percentage within India bounds
  // Approx India bounds: Lat [8, 37], Lng [68, 97]
  function getPos(lat, lng) {
      let x = ((lng - 68) / (97 - 68)) * 100;
      let y = (1 - (lat - 8) / (37 - 8)) * 100;
      
      // Adjust slightly as the SVG abstract shape may not align perfectly with lat long projection
      // But it will look visually pleasing.
      x = Math.max(10, Math.min(x, 90));
      y = Math.max(10, Math.min(y, 90));
      return { x, y }
  }

  return (
    <div style={{ animation: 'fadeUp .3s ease' }}>
        
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
        <StatCard label="Live Hotspots" value={outbreaks.length} delta="Geospatial monitoring" color="#0080aa" icon="🛰️" />
        <StatCard label="Critical Zones" value={outbreaks.filter(o=>o.r0>1.5).length} delta="R0 > 1.5" color="#ff4757" icon="🔥" />
        <StatCard label="Active Pathogens" value={new Set(outbreaks.map(o=>o.disease)).size} delta="Identified strains" color="#6040a8" icon="🦠" />
        <StatCard label="Total Affected" value={outbreaks.reduce((s,o)=>s+o.cases,0)} delta="In clusters" color="#ff7c2a" icon="👥" />
      </div>

      <Card title="Advanced Geospatial Surveillance" badge={<Badge color="blue">Satellite Real-Time</Badge>}>
        <div style={{ position: 'relative', width: '100%', height: '580px', background: '#0a1128', borderRadius: '0 0 10px 10px', overflow: 'hidden', display: 'flex' }}>
          
          {loading ? (
             <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#6b7f96', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff4757', display: 'inline-block', animation: 'pulse 1.5s infinite' }} />
                Synchronizing geospatial data...
             </div>
          ) : (
            <div style={{ display: 'flex', width: '100%' }}>
                
              {/* Map Canvas */}
              <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                  {/* Grid Lines */}
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.15, backgroundImage: 'linear-gradient(rgba(0,212,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.4) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
                  
                  {/* Abstract India Map Outline */}
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents:'none' }}>
                      <svg width="400" height="500" viewBox="-10 -10 120 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.08, filter: 'drop-shadow(0 0 20px rgba(0,212,255,0.5))' }}>
                          <path d={INDIA_SVG} fill="#00d4ff" />
                      </svg>
                  </div>
                  
                  {/* Nodes */}
                  <div style={{ position: 'absolute', width: '400px', height: '500px', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
                  {outbreaks.map((ob, i) => {
                    const pos = getPos(ob.lat, ob.lng);
                    const size = 10 + (ob.cases / 8);
                    const color = ob.color || '#ff4757';
                    const isHovered = hoveredOB === ob.id;
                    
                    return (
                      <div 
                         key={i} 
                         onMouseEnter={() => setHoveredOB(ob.id)}
                         onMouseLeave={() => setHoveredOB(null)}
                         style={{ position: 'absolute', top: `${pos.y}%`, left: `${pos.x}%`, transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'crosshair', zIndex: isHovered ? 50 : 10 }}
                      >
                        {/* Radar Ring */}
                        {ob.status === 'active' && (
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: size*3, height: size*3, borderRadius: '50%', border: `1px solid ${color}`, opacity: 0.8, animation: 'ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite', pointerEvents: 'none' }}></div>
                        )}
                        {/* Core Dot */}
                        <div style={{ width: size, height: size, borderRadius: '50%', background: color, boxShadow: `0 0 15px ${color}`, border: '2px solid rgba(255,255,255,0.3)', transition: 'transform 0.2s', transform: isHovered ? 'scale(1.5)' : 'scale(1)' }}></div>
                        
                        {/* Tooltip Overlay */}
                        {isHovered && (
                            <div style={{ position: 'absolute', bottom: size + 10, background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', color: '#fff', width: 220, backdropFilter: 'blur(10px)', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', zIndex: 60, pointerEvents: 'none', animation: 'fadeUp 0.2s ease' }}>
                                <div style={{ fontSize: 10, color: color, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{ob.status} Cluster</div>
                                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{ob.disease}</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>{ob.location}</div>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 10 }}>
                                    <div>
                                        <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>CASES</div>
                                        <div style={{ fontSize: 13, fontWeight: 600 }}>{ob.cases}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>R0 VALUE</div>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: ob.r0 > 1.5 ? '#ff4757' : '#178a47' }}>{ob.r0}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* Small Label */}
                        {!isHovered && <div style={{ marginTop: 6, fontSize: 9, fontWeight: 600, color: 'rgba(255,255,255,0.8)', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{ob.location.split(',')[0]}</div>}
                      </div>
                    )
                  })}
                  </div>
              </div>
              
              {/* Info Sidebar panel */}
              <div style={{ width: 280, background: 'linear-gradient(270deg, rgba(15,23,42,0.9) 0%, rgba(15,23,42,0.5) 100%)', borderLeft: '1px solid rgba(255,255,255,0.05)', padding: 20, overflowY: 'auto' }}>
                 <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Live Clusters</div>
                 {outbreaks.map(ob => (
                     <div key={ob.id} 
                       onMouseEnter={() => setHoveredOB(ob.id)}
                       onMouseLeave={() => setHoveredOB(null)}
                       style={{ background: hoveredOB === ob.id ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: 12, marginBottom: 8, cursor: 'pointer', transition: 'all 0.2s', borderLeft: `3px solid ${ob.color || '#00d4ff'}` }}
                     >
                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                             <span style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{ob.disease}</span>
                             <span style={{ fontSize: 10, background: ob.status==='active' ? 'rgba(232, 41, 58, 0.2)' : 'rgba(23, 138, 71, 0.2)', color: ob.status==='active' ? '#ff4757' : '#178a47', padding: '2px 6px', borderRadius: 10, fontWeight: 700, textTransform: 'uppercase' }}>{ob.cases} Cases</span>
                         </div>
                         <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{ob.location}</div>
                     </div>
                 ))}
                 
                 <div style={{ marginTop: 30, padding: 12, background: 'rgba(0, 212, 255, 0.05)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }}>
                    <div style={{ fontSize: 10, color: '#00d4ff', fontWeight: 700, marginBottom: 4 }}>SYSTEM NOMINAL</div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Radar overlay updating at 5 min intervals. Satellite transmission active.</div>
                 </div>
              </div>
              
            </div>
          )}
        </div>
      </Card>
      
      <style>{`
        @keyframes ping {
          75%, 100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
