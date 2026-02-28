import { createContext, useContext, useState, useCallback } from 'react'
import * as api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [access, setAccess] = useState(() => localStorage.getItem('aibuddy_access'))
  const [refresh, setRefresh] = useState(() => localStorage.getItem('aibuddy_refresh'))

  const login = useCallback(async (username, password) => {
    const data = await api.login(username, password)
    setAccess(data.access)
    setRefresh(data.refresh)
    localStorage.setItem('aibuddy_access', data.access)
    localStorage.setItem('aibuddy_refresh', data.refresh)
  }, [])

  const logout = useCallback(async () => {
    try {
      if (refresh) await api.logout(refresh, access)
    } catch {
      // ignore
    }
    setAccess(null)
    setRefresh(null)
    localStorage.removeItem('aibuddy_access')
    localStorage.removeItem('aibuddy_refresh')
  }, [access, refresh])

  const isLoggedIn = !!access

  return (
    <AuthContext.Provider value={{ access, refresh, login, logout, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
