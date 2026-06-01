import { useContext, useState, useCallback, useEffect } from 'react'
import { authApi, pointsApi, walletApi } from '@/lib/api'
import { AuthContext } from './authContextDef'

export function AuthProvider({ children }) {
  const [user, setUser]                   = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [token, setToken]                 = useState(() => localStorage.getItem('access_token') || '')
  const [pointsBalance, setPointsBalance] = useState(() => {
    const saved = localStorage.getItem('points_balance')
    return saved !== null ? Number(saved) : null
  })

  const _saveSession = (user, tokens, points) => {
    localStorage.setItem('access_token',   tokens.access_token)
    localStorage.setItem('user',           JSON.stringify(user))
    localStorage.setItem('points_balance', String(points ?? 0))
    setToken(tokens.access_token)
    setUser(user)
    setPointsBalance(points ?? 0)
  }

  const login = useCallback(async (email, password) => {
    const res     = await authApi.login({ email, password })
    const payload = res.data ?? res
    _saveSession(payload.user, payload.tokens, payload.points_balance)
    return payload.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const res     = await authApi.register({ name, email, password })
    const payload = res.data ?? res
    _saveSession(payload.user, payload.tokens, payload.points_balance)
    return payload.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    localStorage.removeItem('points_balance')
    setToken('')
    setUser(null)
    setPointsBalance(null)
  }, [])

  const refreshPointsBalance = useCallback(async () => {
    try {
      const data = await pointsApi.balance()
      const bal  = data.balance ?? data.data?.balance
      if (typeof bal !== 'number') return   // unexpected shape — keep existing value
      localStorage.setItem('points_balance', String(bal))
      setPointsBalance(bal)
      return bal
    } catch {
      // silent — stale value stays displayed
    }
  }, [])

  const refreshWalletBalance = useCallback(async () => {
    try {
      const data = await walletApi.balance()
      const bal  = data.data?.balance_kobo ?? data.data?.balance ?? data.balance_kobo ?? data.balance
      if (typeof bal !== 'number') return   // unexpected shape — keep existing value
      setUser(prev => {
        if (!prev) return prev
        const updated = { ...prev, wallet_balance: bal }
        localStorage.setItem('user', JSON.stringify(updated))
        return updated
      })
      return bal
    } catch {
      // silent — stale value stays displayed
    }
  }, [])

  // On every mount, if already logged in, pull fresh balances from the server
  // so page refreshes and code changes don't leave stale cached values on screen
  useEffect(() => {
    if (user) {
      refreshPointsBalance()
      refreshWalletBalance()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const isAdmin      = user?.role === 'admin' || user?.role === 'superadmin'
  const isSuperadmin = user?.role === 'superadmin'

  return (
    <AuthContext.Provider value={{
      user, token, login, register, logout,
      isAdmin, isSuperadmin,
      pointsBalance, refreshPointsBalance,
      refreshWalletBalance,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
