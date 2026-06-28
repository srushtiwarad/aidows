import { useState, useEffect, useRef } from 'react'
import { Badge } from '../components/UI'
import { ai } from '../utils/api'

const QUICK = [
  ['🇮🇳 India burden', 'What is the current disease burden in India? Key statistics for 2023.'],
  ['🦟 Dengue vs Malaria', 'Compare dengue fever and malaria — symptoms, treatment, prevention.'],
  ['😷 COVID variants', 'What COVID-19 variants are currently circulating and what are their risks?'],
  ['🦠 Nipah outbreak', 'Explain the Nipah virus — transmission, CFR, why it is dangerous.'],
  ['💉 Vaccine gaps', 'Which major infectious diseases still lack effective vaccines?'],
  ['🌍 WHO alerts', 'What global disease outbreaks is WHO currently monitoring?'],
]

function fmt(t) {
  return t
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p style="margin-top:6px">')
    .replace(/\n/g, '<br>')
}

const INIT_MSG = [{
  type: 'bot',
  text: 'Hello! I am **AIDEOWS AI** — powered by Claude.\n\nI can answer questions about diseases, outbreaks, symptoms, medications, WHO guidelines, and public health.\n\nAsk me anything or try a quick question below.',
  time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  ai: true,
}]

export default function ChatbotPage() {
  const [msgs, setMsgs] = useState(() => {
    try { const s = localStorage.getItem('aideows_chat'); return s ? JSON.parse(s) : INIT_MSG } catch { return INIT_MSG }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [apiErr, setApiErr] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [msgs, loading])

  function persist(m) {
    try { localStorage.setItem('aideows_chat', JSON.stringify(m.slice(-60))) } catch {}
  }

  async function send(preset) {
    const msg = preset || input.trim()
    if (!msg || loading) return
    setInput(''); setApiErr('')
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    const history = msgs.filter(m => m.type === 'user' || m.ai).slice(-20).map(m => ({ role: m.type === 'user' ? 'user' : 'assistant', content: m.text }))
    const next = [...msgs, { type: 'user', text: msg, time }]
    setMsgs(next); persist(next); setLoading(true)
    try {
      const res = await ai.chat(msg, history)
      const finalTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      const finished = [...next, { type: 'bot', text: res.response, time: finalTime, ai: true }]
      setMsgs(finished); persist(finished)
    } catch (e) {
      setApiErr(e.message || 'AI error')
    }
    setLoading(false)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 12, animation: 'fadeUp .3s ease', maxHeight: 'calc(100vh - 140px)' }}>
      {/* Chat panel */}
      <div style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1px solid #d1dce8', borderRadius: 12, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #d1dce8', display: 'flex', alignItems: 'center', gap: 10, background: 'linear-gradient(135deg,rgba(0,128,170,.06),rgba(0,107,143,.04))' }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#0080aa,#006b8f)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, boxShadow: '0 2px 6px rgba(0,128,170,.25)' }}>🤖</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 700 }}>AIDEOWS AI Assistant</div>
            <div style={{ fontSize: 9, color: '#6b7f96', fontFamily: 'monospace' }}>{loading ? '● Thinking…' : '● Powered by Claude · Via backend proxy'}</div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => { const f = [{ type: 'bot', text: 'Chat cleared.', time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), ai: true }]; setMsgs(f); persist(f); setApiErr('') }}
              style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #d1dce8', background: '#f8fafc', color: '#6b7f96', fontSize: 9, cursor: 'pointer', fontFamily: 'inherit' }}>Clear</button>
            <Badge color="cyan">Claude AI</Badge>
          </div>
        </div>

        {/* Error */}
        {apiErr && (
          <div style={{ padding: '8px 14px', background: 'rgba(220,40,55,.06)', borderBottom: '1px solid rgba(220,40,55,.18)', fontSize: 11, color: '#cc2233', display: 'flex', gap: 8 }}>
            <span>⚠</span><span style={{ flex: 1 }}>{apiErr}</span>
            <button onClick={() => setApiErr('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cc2233', fontSize: 12 }}>✕</button>
          </div>
        )}

        {/* Messages */}
        <div ref={ref} style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
          {msgs.map((m, i) => {
            const isBot = m.type === 'bot'
            return (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexDirection: isBot ? 'row' : 'row-reverse' }}>
                {isBot && <div style={{ width: 26, height: 26, borderRadius: 7, background: m.ai ? 'linear-gradient(135deg,#0080aa,#006b8f)' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, flexShrink: 0, marginTop: 2 }}>🤖</div>}
                <div style={{ maxWidth: '78%' }}>
                  <div style={{
                    padding: '10px 13px', borderRadius: 10, fontSize: 12, lineHeight: 1.65,
                    background: isBot ? '#f8fafc' : 'linear-gradient(135deg,rgba(0,128,170,.12),rgba(0,107,143,.08))',
                    border: `1px solid ${isBot ? '#e8eef5' : 'rgba(0,128,170,.2)'}`,
                    borderTopLeftRadius: isBot ? 2 : 10, borderTopRightRadius: isBot ? 10 : 2,
                  }}>
                    <div dangerouslySetInnerHTML={{ __html: '<p>' + fmt(m.text) + '</p>' }} />
                  </div>
                  <div style={{ fontSize: 8, color: '#8899aa', marginTop: 3, fontFamily: 'monospace', textAlign: isBot ? 'left' : 'right' }}>
                    {m.time}{m.ai ? ' · Claude' : ' · You'}
                  </div>
                </div>
              </div>
            )
          })}

          {/* Loading bubble */}
          {loading && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: 'linear-gradient(135deg,#0080aa,#006b8f)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, flexShrink: 0, marginTop: 2 }}>🤖</div>
              <div style={{ padding: '10px 13px', borderRadius: 10, borderTopLeftRadius: 2, fontSize: 12, lineHeight: 1.65, background: '#f8fafc', border: '1px solid #e8eef5' }}>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0,1,2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#0080aa', display: 'inline-block', animation: `pulse .9s ${i * .18}s infinite` }} />)}
                  <span style={{ fontSize: 10, color: '#6b7f96', marginLeft: 6, fontFamily: 'monospace' }}>Claude is thinking…</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{ padding: '10px 12px', borderTop: '1px solid #d1dce8', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask about any disease, outbreak, symptom, or treatment… (Enter to send)"
            rows={2}
            style={{ flex: 1, background: '#f8fafc', border: '1px solid #d1dce8', borderRadius: 8, color: '#1a2332', fontSize: 12, padding: '8px 11px', outline: 'none', fontFamily: 'inherit', resize: 'none', lineHeight: 1.5 }}
            onFocus={e => { e.target.style.borderColor = '#0080aa'; e.target.style.boxShadow = '0 0 0 3px rgba(0,128,170,.1)' }}
            onBlur={e => { e.target.style.borderColor = '#d1dce8'; e.target.style.boxShadow = 'none' }}
          />
          <button
            onClick={() => send()} disabled={loading || !input.trim()}
            style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg,#0080aa,#006b8f)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: (loading || !input.trim()) ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: (loading || !input.trim()) ? .5 : 1, flexShrink: 0, boxShadow: '0 2px 8px rgba(0,128,170,.2)' }}
          >{loading ? '…' : '↑'}</button>
        </div>
      </div>

      {/* Quick questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ background: '#fff', border: '1px solid #d1dce8', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #d1dce8', fontFamily: "'Syne',sans-serif", fontSize: 12, fontWeight: 700 }}>Quick Questions</div>
          <div style={{ padding: 10 }}>
            {QUICK.map(([label, q]) => (
              <button key={label} onClick={() => send(q)} disabled={loading}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', borderRadius: 7, border: '1px solid #e8edf4', background: '#f8fafc', color: '#1a2332', fontSize: 11, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', marginBottom: 5, transition: 'all .12s', lineHeight: 1.3 }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(0,128,170,.06)'; e.currentTarget.style.borderColor = 'rgba(0,128,170,.2)' }}
                onMouseOut={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#e8edf4' }}
              >{label}</button>
            ))}
          </div>
        </div>
        <div style={{ background: 'rgba(0,128,170,.05)', border: '1px solid rgba(0,128,170,.18)', borderRadius: 10, padding: 12 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#0080aa', marginBottom: 5 }}>💡 Tip</div>
          <div style={{ fontSize: 10, color: '#6b7f96', lineHeight: 1.6 }}>This chatbot uses the Claude API through a secure backend proxy. Your API key is never exposed in the browser.</div>
        </div>
      </div>
    </div>
  )
}
