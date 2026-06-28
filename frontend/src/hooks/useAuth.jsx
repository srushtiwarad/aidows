import { createContext, useContext, useState, useEffect } from 'react'
import { auth } from '../utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('aideows_token')
    if (token) {
      auth.me()
        .then(u => setUser(u))
        .catch(() => localStorage.removeItem('aideows_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  async function login(email, password) {
    const data = await auth.login(email, password)
    localStorage.setItem('aideows_token', data.token)
    setUser(data.user)
    return data.user
  }

  async function register(name, email, password, role, medicalLicense) {
    const data = await auth.register(name, email, password, role, medicalLicense)
    localStorage.setItem('aideows_token', data.token)
    setUser(data.user)
    return data.user
  }

  async function logout() {
    try { await auth.logout() } catch {}
    localStorage.removeItem('aideows_token')
    setUser(null)
  }

  const ROLE_ACCESS = {
    superadmin: ['overview','alerts','map','analytics','symptom','medicine','diseases','countries','chatbot','ml','reports','admin','users','audit','vaccination','outbreak','settings','who'],
    doctor:     ['overview','alerts','map','analytics','symptom','medicine','doctor','diseases','countries','chatbot','ml','reports','patient','vaccination','outbreak','settings','who'],
    nurse:      ['overview','alerts','map','symptom','medicine','doctor','diseases','chatbot','patient','vaccination','settings','who'],
    analyst:    ['overview','alerts','map','analytics','diseases','countries','ml','reports','admin','settings','who'],
    patient:    ['overview','symptom','chatbot','patient','vaccination','settings'],
  }

  function canAccess(page) {
    if (!user) return false
    return (ROLE_ACCESS[user.role] || []).includes(page)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, canAccess }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() { return useContext(AuthContext) }
