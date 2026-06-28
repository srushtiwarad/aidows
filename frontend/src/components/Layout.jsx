import { useState, useEffect } from 'react'

const NAV_GROUPS = [
  { grp: 'MONITORING', items: [
    { id: 'overview',    icon: '📊', lbl: 'Overview',            badge: false },
    { id: 'alerts',      icon: '🚨', lbl: 'Alerts',              badge: true  },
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
    { id: 'vaccination', icon: '💉', lbl: 'Vaccination',         isSA: false  },
    { id: 'outbreak',    icon: '🧬', lbl: 'Outbreak Investigation', isSA: false },
    { id: 'chatbot',     icon: '🤖', lbl: 'AI Assistant',        isNew: true  },
  ]},
  { grp: 'ANALYTICS', items: [
    { id: 'analytics',   icon: '📈', lbl: 'Analytics',           badge: false },
    { id: 'ml',          icon: '🧠', lbl: 'ML Predictions',      badge: false },
    { id: 'reports',     icon: '📄', lbl: 'Reports & Export',    badge: false },
  ]},
  { grp: 'SYSTEM', items: [
    { id: 'admin',       icon: '🛠️', lbl: 'Admin Intel',         isSA: true   },
    { id: 'users',       icon: '👥', lbl: 'User Directory',      isSA: true   },
    { id: 'audit',       icon: '📜', lbl: 'Audit Logs',          isSA: true   },
    { id: 'settings',    icon: '🔧', lbl: 'Settings',            badge: false },
  ]},
]

const ROLE_LABELS = {
  superadmin: 'Super Admin', doctor: 'Doctor', nurse: 'Nurse',
  analyst: 'Analyst', patient: 'Patient',
}

const ROLE_COLORS = {
  superadmin: 'linear-gradient(135deg,#f97316,#ef4444)',
  doctor: 'linear-gradient(135deg,#10b981,#0ea5e9)',
  nurse: 'linear-gradient(135deg,#a78bfa,#ec4899)',
  analyst: 'linear-gradient(135deg,#8b5cf6,#3b82f6)',
  patient: 'linear-gradient(135deg,#0ea5e9,#06b6d4)',
}

import { useAuth } from '../hooks/useAuth'
import { Badge } from './UI'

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
    <div style={{ display: 'flex', height: '100vh', background: '#080e1a', overflow: 'hidden' }}>
      {/* ── SIDEBAR ── */}
      <div className="sidebar-dark" style={{
        width: collapsed ? 56 : 220, flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        position: 'relative', overflow: 'hidden',
        transition: 'width .28s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 10,
      }}>
        {/* subtle glow */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: 'radial-gradient(ellipse at 50% 0%, rgba(14,165,233,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ padding: '16px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 10, minHeight: 56 }}>
          <div
            onClick={() => setCollapsed(c => !c)}
            style={{
              width: 34, height: 34, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, boxShadow: '0 0 20px rgba(14,165,233,0.4)', cursor: 'pointer',
              transition: 'all 0.3s', animation: 'glow-pulse 3s ease infinite',
            }}
          >🏥</div>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: 14, letterSpacing: '1px', lineHeight: 1.1, background: 'linear-gradient(135deg, #f8fafc, #0ea5e9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AIDEOWS</div>
              <div style={{ fontSize: 8, color: '#475569', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '1.5px' }}>v2 · SURVEILLANCE</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
          {NAV_GROUPS.map(grp => (
            <div key={grp.grp} style={{ marginBottom: 4 }}>
              {!collapsed && (
                <div style={{ fontSize: 9, color: '#334155', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', padding: '10px 8px 4px', fontFamily: "'JetBrains Mono', monospace" }}>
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
                      display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 10,
                      padding: collapsed ? '10px 0' : '8px 10px',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      borderRadius: 10, cursor: accessible ? 'pointer' : 'default',
                      fontSize: 13, fontWeight: 500, marginBottom: 2,
                      color: active ? '#f8fafc' : '#64748b',
                      background: active ? 'linear-gradient(90deg, rgba(14,165,233,0.15), rgba(14,165,233,0.05))' : 'transparent',
                      borderLeft: active && !collapsed ? '2px solid #0ea5e9' : '2px solid transparent',
                      transition: 'all .18s',
                      opacity: accessible ? 1 : .3,
                      boxShadow: active ? '0 2px 6px rgba(0,0,0,0.15)' : 'none',
                    }}
                    onMouseOver={e => { if (!active && accessible) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#cbd5e1' } }}
                    onMouseOut={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748b' } }}
                  >
                    <span style={{ fontSize: 15, width: 18, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                    {!collapsed && <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.lbl}</span>}
                    {!collapsed && item.badge && unacked > 0 && (
                      <span style={{ background: 'rgba(239,68,68,0.2)', color: '#f87171', fontSize: 9, fontWeight: 700, padding: '2px 7px', borderRadius: 10, fontFamily: 'monospace', border: '1px solid rgba(239,68,68,0.3)' }}>{unacked}</span>
                    )}
                    {!collapsed && item.isNew && <Badge color="green" style={{ fontSize: 8 }}>NEW</Badge>}
                    {!collapsed && item.isSA && <span style={{ background: 'rgba(14,165,233,0.15)', color: '#38bdf8', fontSize: 8, fontWeight: 700, padding: '2px 6px', borderRadius: 6, fontFamily: 'monospace', border: '1px solid rgba(14,165,233,0.2)' }}>SA</span>}
                    {!collapsed && !accessible && <span style={{ fontSize: 10, color: '#334155', marginLeft: 'auto' }}>🔒</span>}
                  </div>
                )
              })}
            </div>
          ))}
        </nav>

        {/* User footer */}
        {!collapsed && user && (
          <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)', marginBottom: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: ROLE_COLORS[user.role] || 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                {user.avatar}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {user.name}
                  {user.medicalLicense && <span title={`License: ${user.medicalLicense}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#10b981', color: '#fff', width: 13, height: 13, borderRadius: '50%', fontSize: 8, flexShrink: 0 }}>✓</span>}
                </div>
                <div style={{ fontSize: 9, color: '#475569', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.5px' }}>{ROLE_LABELS[user.role] || user.role}</div>
              </div>
              <button
                onClick={logout}
                style={{ flexShrink: 0, padding: '5px 8px', borderRadius: 7, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, lineHeight: 1, transition: 'all 0.2s' }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.2)' }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)' }}
              >↩</button>
            </div>
          </div>
        )}
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Topbar */}
        <div className="topbar-dark" style={{ height: 52, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12 }}>
          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 800, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', background: 'linear-gradient(90deg, #f8fafc, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AIDEOWS <span style={{ fontWeight: 400, opacity: 0.6 }}>v2</span> — AI Disease Outbreak Early Warning System
          </div>

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap' }}>
              <div style={{ width: 18, height: 18, borderRadius: 5, background: ROLE_COLORS[user.role], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff' }}>{user.avatar}</div>
              <span style={{ color: '#94a3b8' }}>{ROLE_LABELS[user.role] || user.role}</span>
            </div>
          )}

          {[['Backend', '#10b981'], ['JWT Auth', '#10b981'], ['Gemini AI', '#0ea5e9']].map(item => (
            <div key={item[0]} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", whiteSpace: 'nowrap', color: item[1] }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: item[1], animation: 'pulse 2s infinite', display: 'inline-block' }} />
              {item[0]}
            </div>
          ))}

          <div style={{ padding: '4px 12px', background: unacked > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${unacked > 0 ? 'rgba(239,68,68,0.35)' : 'rgba(255,255,255,0.07)'}`, borderRadius: 8, fontSize: 10, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: unacked > 0 ? '#f87171' : '#10b981', whiteSpace: 'nowrap' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: unacked > 0 ? '#ef4444' : '#10b981', display: 'inline-block', marginRight: 5, animation: 'pulse 1.8s infinite' }} />
            {unacked} Alert{unacked !== 1 ? 's' : ''}
          </div>

          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: '#0ea5e9', minWidth: 76, textAlign: 'right', fontWeight: 600 }}>{clock}</div>
          
          <button
            onClick={logout}
            style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#f87171', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0, transition: 'all .2s' }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.18)' }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)' }}
          >↩ Sign Out</button>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '20px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}
