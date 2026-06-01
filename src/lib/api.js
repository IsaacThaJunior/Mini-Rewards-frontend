import axios from 'axios'

export const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.yourdomain.com'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401/403 globally; reject with Error so callers can check .status
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status  = err.response?.status
    const message = err.response?.data?.error || err.message || 'Unknown error'

    if (status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    const error    = new Error(message)
    error.status   = status
    return Promise.reject(error)
  }
)

// Convert limit/offset pagination to page/per_page for all paginated endpoints
const toPage = ({ limit = 20, offset = 0, ...rest }) => ({
  ...rest,
  per_page: limit,
  page: Math.floor(offset / limit) + 1,
})

// ── Auth ──────────────────────────────────────────────────────────
export const authApi = {
  login:    (body) => api.post('/api/v1/auth/login', body).then(r => r.data),
  register: (body) => api.post('/api/v1/auth/register', body).then(r => r.data),
}

// ── Points ────────────────────────────────────────────────────────
export const pointsApi = {
  balance: ()            => api.get('/api/v1/points/balance').then(r => r.data),
  history: (p = {})     => api.get('/api/v1/points/history', { params: toPage(p) }).then(r => r.data),
  award:   (body)        => api.post('/api/v1/points/award', body).then(r => r.data),
}

// ── Wallet ────────────────────────────────────────────────────────
export const walletApi = {
  balance: ()        => api.get('/api/v1/wallet/balance').then(r => r.data),
  history: (p = {}) => api.get('/api/v1/wallet/history', { params: toPage(p) }).then(r => r.data),
}

// ── Redemptions ───────────────────────────────────────────────────
export const redemptionsApi = {
  create:  (body)    => api.post('/api/v1/redemptions', body).then(r => r.data),
  list:    (p = {}) => api.get('/api/v1/redemptions', { params: toPage(p) }).then(r => r.data),
}

// ── API Keys ──────────────────────────────────────────────────────
export const keysApi = {
  list:   ()        => api.get('/api/v1/keys').then(r => r.data),
  create: (body)    => api.post('/api/v1/keys', body).then(r => r.data),
  delete: (id)      => api.delete(`/api/v1/keys/${id}`).then(r => r.data),
}

// ── Admin ─────────────────────────────────────────────────────────
export const adminApi = {
  users:         (p = {})     => api.get('/api/v1/admin/users', { params: toPage(p) }).then(r => r.data),
  userById:      (id)          => api.get(`/api/v1/admin/users/${id}`).then(r => r.data),
  userPoints:    (id, p = {}) => api.get(`/api/v1/admin/users/${id}/points`, { params: toPage(p) }).then(r => r.data),
  userWallet:    (id, p = {}) => api.get(`/api/v1/admin/users/${id}/wallet`, { params: toPage(p) }).then(r => r.data),
  redemptions:   (p = {})     => api.get('/api/v1/admin/redemptions', { params: toPage(p) }).then(r => r.data),
  processRedeem: (id, body)    => api.put(`/api/v1/admin/redemptions/${id}`, body).then(r => r.data),
  stats:         ()            => api.get('/api/v1/admin/stats').then(r => r.data),
  auditLogs:     (p = {})     => api.get('/api/v1/admin/audit-logs', { params: toPage(p) }).then(r => r.data),
  updateRole:    (id, body)    => api.put(`/api/v1/admin/users/${id}/role`, body).then(r => r.data),
  deleteUser:    (id)          => api.delete(`/api/v1/admin/users/${id}`).then(r => r.data),
}
