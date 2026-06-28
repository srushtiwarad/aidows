import { useState } from 'react'
import { Badge, rclr } from '../components/UI'
import { alerts as alertsApi } from '../utils/api'

const LV_CFG = {
  red:    { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   icon: '🔴', label: 'Critical', color: '#f87171' },
  orange: { bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  icon: '🟠', label: 'High',     color: '#fb923c' },
  yellow: { bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.3)',  icon: '🟡', label: 'Warning',  color: '#fbbf24' },
}

export default function AlertsPage({ alerts, onAck, onToast }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.lv === filter)

  async function doAck(id) {
    try { await alertsApi.ack(id); onAck(id); onToast('✓ Alert acknowledged') }
    catch (e) { onToast('⚠ ' + e.message) }
  }

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Summary tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {['red','orange','yellow'].map(lv => {
          const cfg = LV_CFG[lv]
          const count = alerts.filter(a => a.lv === lv && !a.ack).length
          return (
            <div key={lv} onClick={() => setFilter(f => f === lv ? 'all' : lv)}
              style={{ background: filter === lv ? cfg.bg : 'rgba(255,255,255,0.02)', border: `1px solid ${filter === lv ? cfg.border : 'rgba(255,255,255,0.06)'}`, borderRadius: 14, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', transition: 'all 0.25s', boxShadow: filter === lv ? `0 0 20px ${cfg.border}` : 'none', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${cfg.color}, transparent)` }} />
              <div style={{ width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, background: cfg.bg, flexShrink: 0 }}>{cfg.icon}</div>
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 32, fontWeight: 900, color: cfg.color, lineHeight: 1 }}>{count}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 4, fontWeight: 600 }}>{cfg.label} Alerts</div>
              </div>
              {count > 0 && filter !== lv && (
                <div style={{ position: 'absolute', top: 12, right: 14, width: 8, height: 8, borderRadius: '50%', background: cfg.color, animation: 'pulse 1.5s infinite', boxShadow: `0 0 8px ${cfg.color}` }} />
              )}
            </div>
          )
        })}
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {['all','red','orange','yellow'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '7px 18px', borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', border: `1px solid ${filter === f ? '#0ea5e9' : 'rgba(255,255,255,0.07)'}`, background: filter === f ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.03)', color: filter === f ? '#38bdf8' : '#64748b', transition: 'all .2s' }}>
            {f === 'all' ? `All Alerts (${alerts.length})` : f === 'red' ? '🔴 Critical' : f === 'orange' ? '🟠 High' : '🟡 Warning'}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#475569', fontFamily: "'JetBrains Mono', monospace", background: 'rgba(255,255,255,0.03)', padding: '6px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
          {alerts.filter(a => !a.ack).length} unacknowledged
        </span>
      </div>

      {/* Alert cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {filtered.map(a => {
          const cfg = LV_CFG[a.lv] || LV_CFG.yellow
          return (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderRadius: 14, background: a.ack ? 'rgba(255,255,255,0.01)' : cfg.bg, border: `1px solid ${a.ack ? 'rgba(255,255,255,0.04)' : cfg.border}`, opacity: a.ack ? 0.5 : 1, transition: 'all 0.25s', position: 'relative', overflow: 'hidden' }}
              onMouseOver={e => { if (!a.ack) e.currentTarget.style.transform = 'translateX(4px)' }}
              onMouseOut={e => e.currentTarget.style.transform = 'translateX(0)'}
            >
              {/* Left accent */}
              {!a.ack && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: cfg.color, borderRadius: '14px 0 0 14px' }} />}

              {/* Pulsing dot */}
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: rclr(a.sc), boxShadow: `0 0 10px ${rclr(a.sc)}`, flexShrink: 0, animation: a.ack ? 'none' : 'pulse 1.8s infinite' }} />

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: a.ack ? '#64748b' : '#f1f5f9' }}>{a.dis}</span>
                  <Badge color={a.lv}>{(a.lv || '').toUpperCase()}</Badge>
                  {a.auto && <Badge color="purple">AUTO</Badge>}
                  {a.ack  && <Badge color="green">ACK</Badge>}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>📍 {a.zone}</div>
                <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>{a.msg}</div>
              </div>

              {/* Score + Ack */}
              <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 28, fontWeight: 900, color: rclr(a.sc), lineHeight: 1 }}>{a.sc}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#475569' }}>{a.cases} cases</div>
                {!a.ack && (
                  <button onClick={() => doAck(a.id)}
                    style={{ padding: '6px 14px', borderRadius: 8, border: `1px solid rgba(14,165,233,0.3)`, background: 'rgba(14,165,233,0.1)', color: '#38bdf8', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(14,165,233,0.2)'}
                    onMouseOut={e => e.currentTarget.style.background = 'rgba(14,165,233,0.1)'}
                  >✓ Acknowledge</button>
                )}
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div style={{ padding: '60px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 52, marginBottom: 14, opacity: 0.3 }}>✅</div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: '#10b981', marginBottom: 6 }}>All Clear</div>
            <div style={{ fontSize: 13, color: '#475569' }}>No alerts matching this filter</div>
          </div>
        )}
      </div>
    </div>
  )
}
