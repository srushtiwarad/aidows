// ── AIDEOWS API Service ──
// All API calls to the Express backend

const BASE = '/api'

function getToken() {
  return localStorage.getItem('aideows_token') || ''
}

async function request(path, opts = {}) {
  const token = getToken()
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  })
  const data = await res.json().catch(() => ({ error: 'Invalid response' }))
  if (!res.ok) throw new Error(data.error || `API ${res.status}`)
  return data
}

// ── Auth ──
export const auth = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password, role, medicalLicense, mobileNumber) =>
    request('/auth/register', { method: 'POST', body: { name, email, password, role, medicalLicense, mobileNumber } }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
}

// ── Alerts ──
export const alerts = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/alerts${q ? '?' + q : ''}`)
  },
  ack: (id) => request(`/alerts/${id}/ack`, { method: 'POST' }),
  create: (body) => request('/alerts', { method: 'POST', body }),
  delete: (id) => request(`/alerts/${id}`, { method: 'DELETE' }),
}

// ── Cases ──
export const cases = {
  submit: (body) => request('/cases', { method: 'POST', body }),
  list: () => request('/cases'),
  stats: () => request('/cases/stats'),
}

// ── Static data ──
export const data = {
  diseases: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/diseases${q ? '?' + q : ''}`)
  },
  countries: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/countries${q ? '?' + q : ''}`)
  },
  vaccination: () => request('/vaccination'),
  outbreaks: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/outbreaks${q ? '?' + q : ''}`)
  },
  analytics: () => request('/analytics'),
}

// ── AI ──
export const ai = {
  chat: (message, history = []) =>
    request('/ai/chat', { method: 'POST', body: { message, history } }),
  brief: (alertsList) =>
    request('/ai/brief', { method: 'POST', body: { alerts: alertsList } }),
  symptom: (body) =>
    request('/ai/symptom', { method: 'POST', body }),
  medicine: (query) =>
    request('/ai/medicine', { method: 'POST', body: { query } }),
  vaccinationInsights: (vaccines) =>
    request('/ai/vaccination-insights', { method: 'POST', body: { vaccines } }),
  whoFeed: () => request('/ai/who-feed'),
  whoRss: () => request('/ai/who-rss'),
}

// ── Reports ──
export const reports = {
  list: () => request('/reports'),
  log: (body) => request('/reports', { method: 'POST', body }),
}

// ── Admin ──
export const admin = {
  users: () => request('/admin/users'),
  validateUser: (id) => request(`/users/${id}/validate`, { method: 'PUT' }),
  stats: () => request('/admin/stats'),
}

// ── Patients ──
export const patients = {
  getProfile: () => request('/patients/me'),
  addVitals: (body) => request('/patients/me/vitals', { method: 'POST', body }),
  search: (id) => request(`/patients/search/${id}`),
  getById: (id) => request(`/patients/${id}`),
  addVaccination: (userId, body) => request(`/patients/${userId}/vaccinations`, { method: 'POST', body }),
}

// ── Consultations ──
export const consultations = {
  list: () => request('/consultations'),
  start: (doctorId) => request('/consultations', { method: 'POST', body: { doctorId } }),
  message: (id, text) => request(`/consultations/${id}/message`, { method: 'POST', body: { text } }),
  prescribe: (id, tabletName, dosage, duration) => request(`/consultations/${id}/prescription`, { method: 'POST', body: { tabletName, dosage, duration } }),
  doctors: () => request('/consultations/doctors'),
}
