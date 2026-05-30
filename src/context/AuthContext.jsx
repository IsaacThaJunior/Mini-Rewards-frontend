import React, { createContext, useContext, useState, useCallback } from 'react'
import { authApi } from '@/lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('access_token') || '')

  const login = useCallback(async (email, password) => {
    const data = await authApi.login({ email, password })
    localStorage.setItem('access_token', data.tokens.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.tokens.access_token)
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (name, email, password) => {
    const data = await authApi.register({ name, email, password })
    localStorage.setItem('access_token', data.tokens.access_token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setToken(data.tokens.access_token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')
    setToken('')
    setUser(null)
  }, [])

  const isAdmin      = user?.role === 'admin' || user?.role === 'superadmin'
  const isSuperadmin = user?.role === 'superadmin'

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAdmin, isSuperadmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
