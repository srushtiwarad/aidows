export function Badge({ color = 'muted', children, style }) {
  const colors = {
    red:    { bg: 'rgba(239,68,68,.15)',    color: '#f87171',  border: 'rgba(239,68,68,0.3)' },
    orange: { bg: 'rgba(249,115,22,.14)',   color: '#fb923c',  border: 'rgba(249,115,22,0.3)' },
    yellow: { bg: 'rgba(245,158,11,.15)',   color: '#fbbf24',  border: 'rgba(245,158,11,0.3)' },
    green:  { bg: 'rgba(16,185,129,.13)',   color: '#34d399',  border: 'rgba(16,185,129,0.3)' },
    blue:   { bg: 'rgba(59,130,246,.12)',   color: '#60a5fa',  border: 'rgba(59,130,246,0.3)' },
    cyan:   { bg: 'rgba(6,182,212,.12)',    color: '#22d3ee',  border: 'rgba(6,182,212,0.3)'  },
    purple: { bg: 'rgba(139,92,246,.12)',   color: '#a78bfa',  border: 'rgba(139,92,246,0.3)' },
    new:    { bg: 'rgba(16,185,129,.12)',   color: '#34d399',  border: 'rgba(16,185,129,0.3)' },
    muted:  { bg: 'rgba(100,116,139,.12)', color: '#94a3b8',  border: 'rgba(100,116,139,0.3)' },
  }
  const c = colors[color] || colors.muted
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', 'Fira Code', monospace", letterSpacing: '.5px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 4, ...style }}>{children}</span>
  )
}

export function Card({ title, badge, action, children, style }) {
  return (
    <div className="premium-card" style={{ ...style }}>
      {title && (
        <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.02)' }}>
          <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: 15, fontWeight: 700, flex: 1, color: '#f1f5f9', letterSpacing: '0.2px' }}>{title}</span>
          {badge}{action}
        </div>
      )}
      {children}
    </div>
  )
}

export function StatCard({ label, value, delta, deltaUp, color, icon, ac }) {
  return (
    <div className="premium-card" style={{ padding: '20px 22px', position: 'relative', overflow: 'hidden', cursor: 'default' }}>
      {/* top accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, transparent)` }} />
      {/* glow orb */}
      {ac && <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: ac, filter: 'blur(20px)', zIndex: 0, opacity: 0.6 }} />}
      
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          {icon && <span style={{ fontSize: 16, background: 'rgba(255,255,255,0.08)', borderRadius: '8px', padding: '5px 6px', backdropFilter: 'blur(4px)' }}>{icon}</span>}
          {label}
        </div>
        <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 34, fontWeight: 800, color: '#f8fafc', lineHeight: 1, marginBottom: 10, background: `linear-gradient(135deg, #f8fafc, ${color})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{value}</div>
        {delta && (
          <div style={{ fontSize: 11, fontWeight: 600, color: deltaUp === null ? '#64748b' : deltaUp ? '#34d399' : '#f87171', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ padding: '2px 8px', borderRadius: '5px', background: deltaUp === null ? 'rgba(100,116,139,0.1)' : deltaUp ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', border: `1px solid ${deltaUp === null ? 'transparent' : deltaUp ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}` }}>{delta}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function Skel({ h: height = 12, w = '100%', mb = 0 }) {
  return <div className="skel" style={{ height, width: w, marginBottom: mb }} />
}

export function Toast({ msg, visible }) {
  if (!visible) return null
  return (
    <div style={{ position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,30,53,0.96)', color: '#f8fafc', borderRadius: 12, padding: '12px 22px', fontSize: 13, fontWeight: 600, boxShadow: '0 8px 30px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)', zIndex: 9000, animation: 'fadeUp .25s cubic-bezier(0.16,1,0.3,1)', whiteSpace: 'nowrap', maxWidth: 420, textAlign: 'center', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', gap: 8 }}>{msg}</div>
  )
}

export function rclr(sc) {
  if (sc >= 85) return '#ef4444'
  if (sc >= 65) return '#f97316'
  if (sc >= 40) return '#f59e0b'
  return '#10b981'
}

export const S_INP = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  color: '#e2e8f0',
  fontSize: 13,
  padding: '10px 14px',
  outline: 'none',
  transition: 'all 0.2s',
  fontFamily: "'Inter', sans-serif",
}
