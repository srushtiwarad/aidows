import { useState, useEffect } from 'react'
import { Card, Badge, Skel } from '../components/UI'
import { admin as adminApi } from '../utils/api'

export default function AdminUserPage({ onToast }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    setLoading(true)
    try {
      const res = await adminApi.users()
      setUsers(res.users || [])
    } catch (e) {
      onToast('⚠ Failed to load user list')
    }
    setLoading(false)
  }

  async function approveUser(id) {
    try {
      await adminApi.validateUser(id)
      setUsers(users.map(u => u.id === id ? { ...u, accountStatus: 'active' } : u))
      onToast('✓ User approved')
    } catch (e) {
      onToast('⚠ Error approving user')
    }
  }

  const roleColors = {
    superadmin: 'purple',
    doctor: 'green',
    nurse: 'blue',
    analyst: 'orange',
    patient: 'muted'
  }

  return (
    <div style={{ animation: 'fadeUp .4s ease', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Role Breakdown Stat Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }}>
        {['superadmin', 'doctor', 'nurse', 'analyst', 'patient'].map(role => (
          <div key={role} style={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontSize: 10, color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>{role}s</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
               <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, color: '#f1f5f9' }}>{users.filter(u => u.role === role).length}</div>
               <Badge color={roleColors[role]}>●</Badge>
            </div>
          </div>
        ))}
      </div>

      <Card title="User Directory" badge={<Badge color="purple">{users.length} Total Users</Badge>}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['User', 'Role', 'Email', 'Mobile', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '16px 22px', fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [0,1,2,3,4].map(i => (
                  <tr key={i}>
                    {[0,1,2,3,4].map(j => <td key={j} style={{ padding: '16px 22px' }}><Skel h={10} w="80%" /></td>)}
                  </tr>
                ))
              ) : (
                users.map((u, i) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '16px 22px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: u.color || '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>{u.avatar || u.name.charAt(0)}</div>
                        <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: 13 }}>{u.name}</div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 22px' }}><Badge color={roleColors[u.role]}>{u.role.toUpperCase()}</Badge></td>
                    <td style={{ padding: '16px 22px', fontSize: 12, color: '#cbd5e1' }}>{u.email}</td>
                    <td style={{ padding: '16px 22px', fontSize: 12, color: '#cbd5e1' }}>{u.mobileNumber || 'N/A'}</td>
                    <td style={{ padding: '16px 22px' }}>
                      <Badge color={u.accountStatus === 'pending' ? 'orange' : (u.accountStatus === 'active' ? 'green' : 'red')}>
                        {u.accountStatus || 'active'}
                      </Badge>
                    </td>
                    <td style={{ padding: '16px 22px', fontSize: 11, color: '#475569', fontFamily: "'JetBrains Mono', monospace" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '16px 22px' }}>
                      {u.accountStatus === 'pending' && (
                        <button onClick={() => approveUser(u.id)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: 6, color: '#fff', padding: '6px 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: "'Outfit', sans-serif" }}>
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
