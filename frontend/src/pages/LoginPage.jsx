import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'

const DEMO_ACCOUNTS = [
  { email: 'admin@aideows.in', password: 'Admin@1234', role: 'Super Admin', avatar: 'SA', color: 'linear-gradient(135deg, #FF6B6B, #C0392B)', name: 'System Admin' },
  { email: 'doctor@aideows.in', password: 'Doctor@1234', role: 'Doctor', avatar: 'DR', color: 'linear-gradient(135deg, #4FACFE, #00F2FE)', name: 'Dr. Arjun Mehta' },
  { email: 'nurse@aideows.in', password: 'Nurse@1234', role: 'Nurse', avatar: 'NR', color: 'linear-gradient(135deg, #43E97B, #38F9D7)', name: 'Nurse Kavitha R.' },
  { email: 'analyst@aideows.in', password: 'Analyst@1234', role: 'Analyst', avatar: 'AN', color: 'linear-gradient(135deg, #FA709A, #FEE140)', name: 'Rahul Patil' },
  { email: 'patient@aideows.in', password: 'Patient@1234', role: 'Patient', avatar: 'PA', color: 'linear-gradient(135deg, #B1BCE6, #E0EAF5)', name: 'Ananya Krishnan', txtColor: '#333' },
]

export default function LoginPage() {
  const { login, register } = useAuth()
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [role, setRole] = useState('patient')
  const [medicalLicense, setMedicalLicense] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  async function doLogin(e) {
    if (e?.preventDefault) e.preventDefault()
    setErr(''); setLoading(true)
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), pw, role, medicalLicense, mobileNumber)
      } else {
        await login(email.trim(), pw)
      }
    } catch (ex) {
      setErr(ex.message || `Invalid ${isRegister ? 'registration parameters' : 'email or password'}`)
    }
    setLoading(false)
  }

  function toggleMode() {
    setIsRegister(!isRegister)
    setErr('')
    setName('')
    setPw('')
    setMedicalLicense('')
    setMobileNumber('')
  }
  
  const INP = {
    width: '100%', 
    background: 'rgba(255, 255, 255, 0.04)', 
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px', 
    color: '#fff', 
    fontSize: '14px', 
    padding: '14px 16px',
    outline: 'none', 
    transition: 'all 0.3s ease', 
    fontFamily: "'Inter', 'IBM Plex Sans', sans-serif",
    backdropFilter: 'blur(10px)',
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap');
        
        * {
          box-sizing: border-box;
        }
        
        body {
          margin: 0;
          background-color: #050b14;
        }

        .auth-container {
          min-height: 100vh;
          background-color: #030712;
          background-image: 
            radial-gradient(at 0% 0%, rgba(14, 165, 233, 0.4) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(139, 92, 246, 0.3) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(14, 165, 233, 0.4) 0px, transparent 50%),
            radial-gradient(at 0% 100%, rgba(139, 92, 246, 0.3) 0px, transparent 50%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          font-family: 'Inter', sans-serif;
          position: relative;
        }

        .orb-1 {
          position: absolute; top: -150px; right: -150px; width: 600px; height: 600px; 
          border-radius: 50%; 
          background: radial-gradient(circle, rgba(14, 165, 233, 0.2) 0%, rgba(9, 9, 121, 0) 70%); 
          animation: float 15s ease-in-out infinite;
          pointer-events: none;
        }
        
        .orb-2 {
          position: absolute; bottom: -100px; left: -100px; width: 500px; height: 500px; 
          border-radius: 50%; 
          background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, rgba(9, 9, 121, 0) 70%); 
          animation: float2 18s ease-in-out infinite reverse;
          pointer-events: none;
        }

        @keyframes float {
          0% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(30px) translateX(-30px); }
          100% { transform: translateY(0) translateX(0); }
        }

        @keyframes float2 {
          0% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-40px) translateX(40px); }
          100% { transform: translateY(0) translateX(0); }
        }

        .glass-card {
          background: rgba(15, 23, 42, 0.7);
          border-radius: 24px;
          padding: 40px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          width: 100%;
          max-width: 440px;
          position: relative;
          z-index: 10;
          opacity: 0;
          transform: translateY(20px);
          animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .input-wrapper {
          position: relative;
        }

        .input-wrapper:focus-within input, .input-wrapper:focus-within select {
          border-color: rgba(0, 212, 255, 0.5);
          box-shadow: 0 0 0 4px rgba(0, 212, 255, 0.1);
          background: rgba(255, 255, 255, 0.08); /* slightly lighter on focus */
        }

        .input-wrapper input::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }
        
        .main-btn {
          width: 100%;
          padding: 14px 0;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%);
          color: #fff;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          font-family: inherit;
          box-shadow: 0 8px 20px rgba(14, 165, 233, 0.25);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }
        
        .main-btn::after {
          content: '';
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 100%);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .main-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(14, 165, 233, 0.4);
        }
        
        .main-btn:hover:not(:disabled)::after {
          opacity: 1;
        }
        
        .main-btn:active:not(:disabled) {
          transform: translateY(1px);
        }

        .main-btn:disabled {
          background: rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.4);
          box-shadow: none;
          cursor: not-allowed;
        }

        .link-btn {
          background: none; border: none; color: #38bdf8; 
          font-size: 14px; font-weight: 500; cursor: pointer; 
          font-family: inherit; padding: 0;
          transition: color 0.2s;
        }
        
        .link-btn:hover {
          color: #fff;
          text-shadow: 0 0 8px rgba(56, 189, 248, 0.5);
        }
        
        .demo-item {
          transition: all 0.2s;
          border: 1px solid transparent;
        }
        
        .demo-item:hover {
          background: rgba(255,255,255,0.05);
          border-color: rgba(255,255,255,0.1);
          transform: translateX(4px);
        }

        /* Custom scrollbar for demo dropdown */
        .demo-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .demo-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .demo-scroll::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 4px;
        }
        
        .logo-icon {
          animation: pulse-glow 3s infinite alternate;
        }
        
        @keyframes pulse-glow {
          0% { box-shadow: 0 0 15px rgba(14, 165, 233, 0.2); }
          100% { box-shadow: 0 0 35px rgba(14, 165, 233, 0.6); }
        }
      `}</style>
      
      <div className="auth-container">
        <div className="orb-1" />
        <div className="orb-2" />

        <div className="glass-card">
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div className="logo-icon" style={{
              width: 72, height: 72, borderRadius: 20,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03))',
              border: '1px solid rgba(255,255,255,0.2)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, marginBottom: 16,
              backdropFilter: 'blur(10px)',
            }}>✨</div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 28, fontWeight: 700, color: '#fff', letterSpacing: '1px' }}>AIDEOWS</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 6, fontWeight: 300 }}>AI Disease Outbreak Warning System</div>
          </div>

          <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 600, color: '#fff', marginBottom: 8 }}>
            {isRegister ? 'Create an account' : 'Welcome back'}
          </div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 32, fontWeight: 300 }}>
            {isRegister ? 'Enter your details to register.' : 'Enter your credentials to access your dashboard.'}
          </div>

          {err && (
            <div style={{ 
              background: 'rgba(255, 60, 60, 0.1)', border: '1px solid rgba(255, 60, 60, 0.2)', 
              borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#ff6b6b', 
              marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10,
              animation: 'fadeUp 0.3s ease forwards'
            }}>
              <span style={{fontSize: 16}}>⚠</span> {err}
            </div>
          )}

          {isRegister && (
            <div className="input-wrapper" style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Full Name</label>
              <input
                type="text" value={name}
                onChange={e => { setName(e.target.value); setErr('') }}
                placeholder="e.g. John Doe" style={INP}
              />
            </div>
          )}

          {isRegister && (
            <div className="input-wrapper" style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Mobile Number</label>
              <input
                type="text" value={mobileNumber}
                onChange={e => { setMobileNumber(e.target.value); setErr('') }}
                placeholder="e.g. +91 9876543210" style={INP}
              />
            </div>
          )}

          {isRegister && (role === 'doctor' || role === 'nurse') && (
            <div className="input-wrapper" style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Medical License Number</label>
              <input
                type="text" value={medicalLicense}
                onChange={e => { setMedicalLicense(e.target.value); setErr('') }}
                placeholder="e.g. MED-12345" style={INP}
              />
            </div>
          )}

          <div className="input-wrapper" style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Email Address</label>
            <input
              type="email" value={email}
              onChange={e => { setEmail(e.target.value); setErr('') }}
              onKeyDown={e => e.key === 'Enter' && doLogin()}
              placeholder="you@aideows.health" style={INP}
            />
          </div>

          <div className="input-wrapper" style={{ marginBottom: isRegister ? 16 : 28 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'} value={pw}
                onChange={e => { setPw(e.target.value); setErr('') }}
                onKeyDown={e => e.key === 'Enter' && doLogin()}
                placeholder="••••••••"
                style={{ ...INP, paddingRight: 48, letterSpacing: showPw ? 'normal' : '2px' }}
              />
              <button
                type="button" onClick={() => setShowPw(s => !s)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: 16, padding: '4px' }}
              >{showPw ? '🙈' : '👁'}</button>
            </div>
          </div>

          {isRegister && (
            <div className="input-wrapper" style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginBottom: 8 }}>Role</label>
              <select value={role} onChange={e => setRole(e.target.value)} style={{ ...INP, cursor: 'pointer', appearance: 'none' }}>
                <option style={{background: '#1a2332', color: '#fff'}} value="patient">Patient</option>
                <option style={{background: '#1a2332', color: '#fff'}} value="nurse">Nurse</option>
                <option style={{background: '#1a2332', color: '#fff'}} value="doctor">Doctor</option>
                <option style={{background: '#1a2332', color: '#fff'}} value="analyst">Analyst</option>
                <option style={{background: '#1a2332', color: '#fff'}} value="superadmin">Super Admin</option>
              </select>
              <div style={{position: 'absolute', right: 16, top: '42px', color: 'rgba(255,255,255,0.5)', pointerEvents: 'none'}}>▼</div>
            </div>
          )}

          <button
            onClick={doLogin} disabled={loading || !email || !pw || (isRegister && !name) || (isRegister && (role === 'doctor' || role === 'nurse') && !medicalLicense)}
            className="main-btn"
          >
            {loading ? (isRegister ? 'Creating Account...' : 'Authenticating...') : (isRegister ? 'Sign Up' : 'Sign In')}
          </button>

          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>
              {isRegister ? 'Already have an account? ' : 'New to AIDEOWS? '}
              <button onClick={toggleMode} className="link-btn">
                {isRegister ? 'Sign in' : 'Create an account'}
              </button>
            </span>
          </div>

          {/* Demo hint */}
          <div style={{ textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20 }}>
            <button
              onClick={() => setShowHint(s => !s)}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <span>View demo accounts</span>
              <span style={{transform: showHint ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s'}}>▼</span>
            </button>

            {showHint && (
              <div className="demo-scroll" style={{ 
                marginTop: 16, background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.05)', 
                borderRadius: 12, padding: 8, textAlign: 'left',
                maxHeight: '180px', overflowY: 'auto',
                animation: 'fadeUp 0.3s ease forwards'
              }}>
                {DEMO_ACCOUNTS.map(u => (
                  <div
                    key={u.email}
                    className="demo-item"
                    onClick={() => { setEmail(u.email); setPw(u.password); setShowHint(false) }}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px', borderRadius: 8, cursor: 'pointer', marginBottom: 4 }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: u.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: u.txtColor || '#fff', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>{u.avatar}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: '#fff' }}>{u.name} <span style={{fontSize:11, color: 'rgba(255,255,255,0.4)'}}>({u.role})</span></div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{u.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 20, textAlign: 'center', width: '100%', fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 300, zIndex: 10 }}>
          © {new Date().getFullYear()} AIDEOWS • Secure Authentication
        </div>
      </div>
    </>
  )
}
