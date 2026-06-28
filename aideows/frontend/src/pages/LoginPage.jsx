import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

const DEMO_ACCOUNTS = [
  { email: 'admin@aideows.in',   password: 'Admin@1234',   role: 'Super Admin',  avatar: 'PS', color: '#0080aa', name: 'Dr. Priya Sharma' },
  { email: 'doctor@aideows.in',  password: 'Doctor@1234',  role: 'Doctor',       avatar: 'AM', color: '#178a47', name: 'Dr. Arjun Mehta' },
  { email: 'nurse@aideows.in',   password: 'Nurse@1234',   role: 'Nurse',        avatar: 'KR', color: '#c98a00', name: 'Nurse Kavitha R.' },
  { email: 'analyst@aideows.in', password: 'Analyst@1234', role: 'Analyst',      avatar: 'RP', color: '#6040a8', name: 'Rahul Patil' },
  { email: 'patient@aideows.in', password: 'Patient@1234', role: 'Patient',      avatar: 'AK', color: '#e85520', name: 'Ananya Krishnan' },
]

const INP = {
  width: '100%', background: '#f8fafc', border: '1px solid #d1dce8',
  borderRadius: 8, color: '#1a2332', fontSize: 13, padding: '10px 13px',
  outline: 'none', transition: 'all .15s', fontFamily: "'IBM Plex Sans',sans-serif",
}

export default function LoginPage() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showHint, setShowHint] = useState(false)

  async function doLogin(e) {
    if (e?.preventDefault) e.preventDefault()
    setErr(''); setLoading(true)
    try {
      await login(email.trim(), pw)
    } catch (ex) {
      setErr(ex.message || 'Invalid email or password')
    }
    setLoading(false)
  }

  function onFocus(e) { e.target.style.borderColor = '#0080aa'; e.target.style.boxShadow = '0 0 0 3px rgba(0,128,170,.12)' }
  function onBlur(e)  { e.target.style.borderColor = '#d1dce8'; e.target.style.boxShadow = 'none' }

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(135deg,#e8f0f8 0%,#f0f4f8 50%,#e4eef8 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      fontFamily: "'IBM Plex Sans',sans-serif",
    }}>
      {/* BG orbs */}
      <div style={{ position: 'fixed', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,128,170,.07)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(0,128,170,.05)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: 'linear-gradient(135deg,#0080aa,#006b8f)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, boxShadow: '0 8px 24px rgba(0,128,170,.25)', marginBottom: 14,
            animation: 'loadPulse 1.5s ease-in-out infinite',
          }}>🏥</div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, color: '#1a2332', letterSpacing: '.3px' }}>AIDEOWS</div>
          <div style={{ fontSize: 12, color: '#6b7f96', marginTop: 4, fontFamily: 'monospace' }}>AI Disease Outbreak Early Warning System v2</div>
        </div>

        {/* Card */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 32, boxShadow: '0 4px 24px rgba(0,80,140,.1)', border: '1px solid #d1dce8' }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, color: '#1a2332', marginBottom: 6 }}>Sign in</div>
          <div style={{ fontSize: 12, color: '#6b7f96', marginBottom: 24 }}>Enter your credentials to access the dashboard</div>

          {err && (
            <div style={{ background: 'rgba(220,40,55,.07)', border: '1px solid rgba(220,40,55,.2)', borderRadius: 8, padding: '9px 12px', fontSize: 12, color: '#cc2233', marginBottom: 16, display: 'flex', gap: 7 }}>
              ⚠ {err}
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6b7f96', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 5, fontFamily: 'monospace' }}>Email Address</label>
            <input
              type="email" value={email}
              onChange={e => { setEmail(e.target.value); setErr('') }}
              onKeyDown={e => e.key === 'Enter' && doLogin()}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="you@aideows.health" style={INP}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#6b7f96', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 5, fontFamily: 'monospace' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'} value={pw}
                onChange={e => { setPw(e.target.value); setErr('') }}
                onKeyDown={e => e.key === 'Enter' && doLogin()}
                onFocus={onFocus} onBlur={onBlur}
                placeholder="Enter your password"
                style={{ ...INP, paddingRight: 40 }}
              />
              <button
                type="button" onClick={() => setShowPw(s => !s)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6b7f96', fontSize: 14 }}
              >{showPw ? '🙈' : '👁'}</button>
            </div>
          </div>

          <button
            onClick={doLogin} disabled={loading || !email || !pw}
            style={{
              width: '100%', padding: '11px 0', borderRadius: 9, border: 'none',
              background: 'linear-gradient(135deg,#0080aa,#006b8f)', color: '#fff',
              fontWeight: 700, fontSize: 14, cursor: (loading || !email || !pw) ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', opacity: (loading || !email || !pw) ? .6 : 1,
              boxShadow: '0 4px 14px rgba(0,128,170,.28)', transition: 'all .15s', marginBottom: 16,
            }}
          >{loading ? 'Signing in…' : 'Sign In →'}</button>

          {/* Demo hint */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={() => setShowHint(s => !s)}
              style={{ background: 'none', border: 'none', color: '#0080aa', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}
            >View demo credentials</button>

            {showHint && (
              <div style={{ marginTop: 12, background: '#f0f7fc', border: '1px solid #c0d8e8', borderRadius: 8, padding: 12, textAlign: 'left' }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: '#0080aa', marginBottom: 8, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '.5px' }}>Demo Accounts</div>
                {DEMO_ACCOUNTS.map(u => (
                  <div
                    key={u.email}
                    onClick={() => { setEmail(u.email); setPw(u.password); setShowHint(false) }}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, cursor: 'pointer', marginBottom: 3, transition: 'background .12s' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(0,128,170,.08)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ width: 22, height: 22, borderRadius: 5, background: u.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{u.avatar}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 600, color: '#1a2332' }}>{u.role} — {u.name}</div>
                      <div style={{ fontSize: 9, color: '#6b7f96', fontFamily: 'monospace' }}>{u.email}</div>
                    </div>
                    <span style={{ fontSize: 9, color: '#8899aa', fontFamily: 'monospace' }}>{u.password}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 10, color: '#8899aa', fontFamily: 'monospace' }}>
          © 2025 AIDEOWS · MCA Major Project · JWT Auth · AES-256
        </div>
      </div>
    </div>
  )
}
