import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Badge } from './UI'

const NAV_GROUPS = [
  { grp: 'MONITORING', items: [
    { id: 'overview',    icon: '📊', lbl: 'Overview',            badge: false },
    { id: 'alerts',      icon: '🚨', lbl: 'Alerts',              badge: true },
    { id: 'map',         icon: '🗺', lbl: 'Outbreak Map',        badge: false },
    { id: 'who',         icon: '🌍', lbl: 'WHO Live Feed',       badge: false },
  ]},
  { grp: 'CLINICAL', items: [
    { id: 'symptom',     icon: '🔬', lbl: 'Symptom Checker',     badge: false },
    { id: 'medicine',    icon: '💊', lbl: 'Medicine Lookup',     badge: false },
    { id: 'doctor',      icon: '🩺', lbl: 'Case Reporter',       badge: false },
    { id: 'patient',     icon: '👤', lbl: 'Patient Portal',      badge: false },
  ]},
  { grp: 'INTELLIGENCE', items: [
    { id: 'diseases',    icon: '🦠', lbl: 'Disease Library',     badge: false },
    { id: 'countries',   icon: '🌐', lbl: 'Global Burden',       badge: false },
    { id: 'vaccination', icon: '💉', lbl: 'Vaccination',         isSA: false },
    { id: 'outbreak',    icon: '🧬', lbl: 'Outbreak Investigation', isSA: false },
    { id: 'chatbot',     icon: '🤖', lbl: 'AI Assistant',        isNew: true },
  ]},
  { grp: 'ANALYTICS', items: [
    { id: 'analytics',   icon: '📈', lbl: 'Analytics',           badge: false },
    { id: 'ml',          icon: '🧠', lbl: 'ML Predictions',      badge: false },
    { id: 'reports',     icon: '📄', lbl: 'Reports & Export',    badge: false },
  ]},
  { grp: 'SYSTEM', items: [
    { id: 'admin',       icon: '⚙️', lbl: 'Admin Panel',         isSA: true },
    { id: 'settings',    icon: '🔧', lbl: 'Settings',            badge: false },
  ]},
]

const ROLE_LABELS = {
  superadmin: 'Super Admin', doctor: 'Doctor', nurse: 'Nurse',
  analyst: 'Analyst', patient: 'Patient',
}

export default function Layout({ page, onNav, unacked, children }) {
  const { user, logout, canAccess } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [clock, setClock] = useState('')

  useEffect(() => {
    function tick() {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])

  function navTo(id) {
    if (canAccess(id)) onNav(id)
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f0f4f8', overflow: 'hidden' }}>
      {/* ── SIDEBAR ── */}
      <div style={{
        width: collapsed ? 52 : 214, flexShrink: 0,
        background: '#fff', borderRight: '1px solid #d1dce8',
        display: 'flex', flexDirection: 'column',
        position: 'relative', overflow: 'hidden',
        transition: 'width .25s ease',
      }}>
        {/* gradient overlay */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 120, background: 'linear-gradient(180deg,rgba(0,128,170,.05) 0%,transparent 100%)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ padding: '14px 12px', borderBottom: '1px solid #d1dce8', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            onClick={() => setCollapsed(c => !c)}
            style={{
              width: 32, height: 32, borderRadius: 7, flexShrink: 0,
              background: 'linear-gradient(135deg,#00d4ff,#0099cc)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, boxShadow: '0 0 14px rgba(0,128,170,.22)', cursor: 'pointer',
            }}
          >🏥</div>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 13, letterSpacing: '.5px', lineHeight: 1.1 }}>AIDEOWS</div>
              <div style={{ fontSize: 8, color: '#6b7f96', fontFamily: 'monospace', letterSpacing: 1 }}>v2 · FULL STACK</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 6px' }}>
          {NAV_GROUPS.map(grp => (
            <div key={grp.grp}>
              {!collapsed && (
                <div style={{ fontSize: 9, color: '#8899aa', fontWeight: 600, letterSpacing: '1.4px', textTransform: 'uppercase', padding: '10px 8px 5px', fontFamily: 'monospace' }}>
                  {grp.grp}
                </div>
              )}
              {grp.items.map(item => {
                const active = page === item.id
                const accessible = canAccess(item.id)
                return (
                  <div
                    key={item.id}
                    onClick={() => navTo(item.id)}
                    title={collapsed ? item.lbl : ''}
                    style={{
                      display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 9,
                      padding: collapsed ? '9px 0' : '7px 9px',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      borderRadius: 7, cursor: accessible ? 'pointer' : 'default',
                      fontSize: 12, fontWeight: 500, marginBottom: 1,
                      color: active ? '#0080aa' : '#6b7f96',
                      background: active ? 'linear-gradient(90deg,rgba(0,128,170,.12),transparent)' : 'transparent',
                      borderLeft: active && !collapsed ? '2px solid #00d4ff' : '2px solid transparent',
                      transition: 'all .15s', opacity: accessible ? 1 : .45,
                    }}
                    onMouseOver={e => { if (!active) { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#1a2332' } }}
                    onMouseOut={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#6b7f96' } }}
                  >
                    <span style={{ fontSize: 15, width: 18, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                    {!collapsed && <span style={{ flex: 1 }}>{item.lbl}</span>}
                    {!collapsed && item.badge && unacked > 0 && (
                      <span style={{ background: 'rgba(220,40,55,.2)', color: '#ff4757', fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 10, fontFamily: 'monospace' }}>{unacked}</span>
                    )}
                    {!collapsed && item.isNew && <Badge color="new" style={{ fontSize: 8 }}>NEW</Badge>}
                    {!collapsed && item.isSA && <span style={{ background: 'rgba(0,128,170,.15)', color: '#0080aa', fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 10, fontFamily: 'monospace' }}>SA</span>}
                    {!collapsed && !accessible && <span style={{ fontSize: 8, color: '#b8c9db', marginLeft: 'auto' }}>🔒</span>}
                  </div>
                )
              })}
            </div>
          ))}
        </nav>

        {/* User footer */}
        {!collapsed && user && (
          <div style={{ padding: '8px 10px', borderTop: '1px solid #d1dce8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f1f5f9', borderRadius: 8, border: '1px solid #d1dce8', marginBottom: 6 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: user.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                {user.avatar}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#1a2332', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</div>
                <div style={{ fontSize: 9, color: '#6b7f96', fontFamily: 'monospace' }}>{ROLE_LABELS[user.role] || user.role}</div>
              </div>
              <button
                onClick={logout}
                style={{ flexShrink: 0, padding: '5px 7px', borderRadius: 6, border: '1px solid #e0c8c8', background: '#fdf2f2', color: '#cc3333', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, lineHeight: 1 }}
                onMouseOver={e => { e.currentTarget.style.background = '#fce8e8' }}
                onMouseOut={e => { e.currentTarget.style.background = '#fdf2f2' }}
              >↩</button>
            </div>
          </div>
        )}
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Topbar */}
        <div style={{ height: 50, flexShrink: 0, background: '#fff', borderBottom: '1px solid #d1dce8', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 10 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 700, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            AIDEOWS <span style={{ color: '#0080aa' }}>v2</span> — AI Disease Outbreak Early Warning
          </div>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 9px', background: '#f1f5f9', border: '1px solid #d1dce8', borderRadius: 5, fontSize: 9, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: user.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, fontWeight: 700, color: '#fff' }}>{user.avatar}</div>
              {ROLE_LABELS[user.role] || user.role}
            </div>
          )}
          {[['Backend', '#178a47'], ['JWT Auth', '#178a47'], ['Claude AI', '#0080aa']].map(item => (
            <div key={item[0]} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 9px', background: '#f1f5f9', border: '1px solid #d1dce8', borderRadius: 5, fontSize: 9, fontWeight: 600, fontFamily: 'monospace', whiteSpace: 'nowrap', color: item[1] }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: item[1], animation: 'pulse 1.8s infinite', display: 'inline-block' }} />
              {item[0]}
            </div>
          ))}
          <div style={{ padding: '3px 9px', background: '#f1f5f9', border: `1px solid ${unacked > 0 ? 'rgba(220,40,55,.35)' : '#d1dce8'}`, borderRadius: 5, fontSize: 9, fontWeight: 600, fontFamily: 'monospace', color: unacked > 0 ? '#ff4757' : '#178a47', whiteSpace: 'nowrap' }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: unacked > 0 ? '#ff4757' : '#178a47', display: 'inline-block', marginRight: 4, animation: 'pulse 1.8s infinite' }} />
            {unacked} Alert{unacked !== 1 ? 's' : ''}
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#0080aa', minWidth: 72, textAlign: 'right' }}>{clock}</div>
          <button
            onClick={logout}
            style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid #e0c8c8', background: '#fdf2f2', color: '#cc3333', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0, transition: 'all .15s' }}
            onMouseOver={e => { e.currentTarget.style.background = '#fce8e8' }}
            onMouseOut={e => { e.currentTarget.style.background = '#fdf2f2' }}
          >↩ Sign Out</button>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
