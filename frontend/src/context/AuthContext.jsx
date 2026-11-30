import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)

  const applyAuthPayload = useCallback((payload) => {
    if (payload?.user) {
      setUser(payload.user)
    }
    if (Object.prototype.hasOwnProperty.call(payload ?? {}, 'subscription')) {
      setSubscription(payload.subscription ?? null)
    }
  }, [])

  const persistSession = useCallback(
    (payload) => {
      localStorage.setItem('auth_token', payload.token)
      applyAuthPayload(payload)
    },
    [applyAuthPayload],
  )

  const clearSession = useCallback(() => {
    localStorage.removeItem('auth_token')
    setUser(null)
    setSubscription(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    if (!token) {
      setLoading(false)
      return
    }

    api
      .get('/me')
      .then((res) => applyAuthPayload(res.data))
      .catch(() => clearSession())
      .finally(() => setLoading(false))
  }, [applyAuthPayload, clearSession])

  useEffect(() => {
    const onSessionExpired = () => {
      setUser(null)
      setSubscription(null)
    }
    window.addEventListener('auth:session-expired', onSessionExpired)
    return () => window.removeEventListener('auth:session-expired', onSessionExpired)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/login', { email, password })
    persistSession(res.data)
    return res.data.user
  }, [persistSession])

  const register = useCallback(async (name, email, password, password_confirmation) => {
    const res = await api.post('/register', {
      name,
      email,
      password,
      password_confirmation,
    })
    persistSession(res.data)
    return res.data.user
  }, [persistSession])

  const logout = useCallback(async () => {
    try {
      await api.post('/logout')
    } catch {
      // Token may already be invalid; still clear local session.
    }
    clearSession()
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    const res = await api.get('/me')
    applyAuthPayload(res.data)
    return res.data.user
  }, [applyAuthPayload])

  const value = useMemo(
    () => ({
      user,
      subscription,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: Boolean(user?.is_admin),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, subscription, loading, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}