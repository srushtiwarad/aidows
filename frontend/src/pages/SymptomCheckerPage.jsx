import { useState } from 'react'
import { Card, Badge } from '../components/UI'
import { ai } from '../utils/api'

const SEVERITY_OPTIONS = [
  { value: 'mild',     label: 'Mild',     color: '#10b981', desc: 'Minor discomfort' },
  { value: 'moderate', label: 'Moderate', color: '#f59e0b', desc: 'Daily impact'     },
  { value: 'severe',   label: 'Severe',   color: '#f97316', desc: 'Urgent attention' },
  { value: 'critical', label: 'Critical', color: '#ef4444', desc: 'Emergency care'   },
]

export default function SymptomCheckerPage({ onToast }) {
  const [symptoms, setSymptoms] = useState('')
  const [duration, setDuration] = useState('')
  const [severity, setSeverity] = useState('moderate')
  const [age, setAge] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!symptoms.trim()) { if (onToast) onToast('⚠ Please describe symptoms'); return }
    setLoading(true); setResult(null)
    try {
      const res = await ai.symptom({ symptoms, duration, severity, age })
      setResult(res.analysis)
    } catch (err) {
      if (onToast) onToast('⚠ ' + err.message)
    }
    setLoading(false)
  }

  const INP = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#e2e8f0', fontSize: 13, padding: '10px 14px', outline: 'none', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s', resize: 'none' }
  const LBL = { display: 'block', fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8, fontFamily: "'JetBrains Mono', monospace" }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, animation: 'fadeUp .4s ease' }}>
      
      {/* Input Panel */}
      <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(139,92,246,0.15), rgba(14,165,233,0.08))' }}>
          <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 17, color: '#f8fafc', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>🔬</span> Clinical Symptom Input
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>AI-powered differential diagnosis using Gemini</p>
        </div>
        
        <form onSubmit={handleSubmit} style={{ padding: 28 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={LBL}>Describe Symptoms <span style={{ color: '#ef4444' }}>*</span></label>
            <textarea
              value={symptoms}
              onChange={e => setSymptoms(e.target.value)}
              placeholder="e.g. High fever (39°C) for 3 days, severe headache, joint pain, skin rash on arms..."
              rows={5}
              style={INP}
              required
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <label style={LBL}>Duration</label>
              <input type="text" value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g. 3 days" style={INP} />
            </div>
            <div>
              <label style={LBL}>Patient Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="Years" style={INP} />
            </div>
          </div>
          
          <div style={{ marginBottom: 24 }}>
            <label style={LBL}>Assessed Severity</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {SEVERITY_OPTIONS.map(opt => (
                <div key={opt.value} onClick={() => setSeverity(opt.value)} style={{ border: `2px solid ${severity === opt.value ? opt.color : 'rgba(255,255,255,0.06)'}`, background: severity === opt.value ? `${opt.color}15` : 'rgba(255,255,255,0.02)', padding: '12px 8px', borderRadius: 10, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', boxShadow: severity === opt.value ? `0 0 15px ${opt.color}40` : 'none' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: severity === opt.value ? opt.color : '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{opt.label}</div>
                  <div style={{ fontSize: 10, color: '#475569' }}>{opt.desc}</div>
                </div>
              ))}
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading || !symptoms.trim()}
            style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: loading ? 'rgba(139,92,246,0.4)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: loading || !symptoms.trim() ? 'not-allowed' : 'pointer', fontFamily: "'Outfit', sans-serif", boxShadow: '0 6px 20px rgba(124,58,237,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all 0.2s' }}
          >
            {loading ? (
              <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', display: 'inline-block' }} /> Analyzing with Gemini AI...</>
            ) : (
              <><span style={{ fontSize: 18 }}>🧠</span> Run Differential Diagnosis</>
            )}
          </button>
        </form>
      </div>

      {/* Analysis Output Panel */}
      <div style={{ background: '#0f172a', borderRadius: 16, border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(90deg, rgba(59,130,246,0.12), rgba(14,165,233,0.08))', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 17, color: '#f8fafc', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>🤖</span> AI Diagnostic Report
          </h3>
          <Badge color="purple">Gemini AI</Badge>
        </div>
        
        <div style={{ flex: 1, padding: 28, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {loading && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {[0,1,2,3,4].map(i => (
                  <div key={i} style={{ width: 4, height: 24, borderRadius: 4, background: '#7c3aed', animation: `pulse 0.8s ${i * 0.12}s ease-in-out infinite` }} />
                ))}
              </div>
              <div style={{ fontSize: 13, color: '#64748b', textAlign: 'center', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '1px' }}>
                ANALYZING SYMPTOM PATTERNS<br/>
                <span style={{ fontSize: 11, color: '#334155' }}>Cross-referencing disease database...</span>
              </div>
            </div>
          )}
          
          {!loading && !result && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: 0.5 }}>
              <div style={{ fontSize: 56 }}>🩺</div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 6 }}>Awaiting Input</div>
                <div style={{ fontSize: 13, color: '#64748b' }}>Describe symptoms to generate a detailed<br/>clinical differential diagnosis report</div>
              </div>
            </div>
          )}
          
          {!loading && result && (
            <div style={{ animation: 'fadeUp 0.4s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: 14, background: 'rgba(16,185,129,0.08)', borderRadius: 10, border: '1px solid rgba(16,185,129,0.2)' }}>
                <span style={{ fontSize: 18 }}>✅</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>Analysis Complete</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>Generated by Gemini AI · For clinical reference only</div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{result}</div>
              
              <div style={{ marginTop: 20, padding: '12px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, fontSize: 11, color: '#fbbf24' }}>
                ⚠ This AI-generated analysis is for informational purposes only. Always consult a qualified medical professional for diagnosis and treatment decisions.
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
