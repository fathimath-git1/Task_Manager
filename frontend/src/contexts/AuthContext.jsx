import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { api, tokenStore } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function fetchMe() {
    const res = await api.get('/api/auth/me/')
    setUser(res.data)
  }

  async function login({ username, password }) {
    const res = await api.post('/api/auth/login/', { username, password })
    tokenStore.setTokens({ access: res.data.access, refresh: res.data.refresh })
    await fetchMe()
  }

  async function register({ username, email, password }) {
    await api.post('/api/auth/register/', { username, email, password })
    await login({ username, password })
  }

  function logout() {
    tokenStore.clear()
    setUser(null)
  }

  useEffect(() => {
    ;(async () => {
      try {
        if (tokenStore.getAccess()) {
          await fetchMe()
        }
      } catch {
        tokenStore.clear()
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login,
      register,
      logout
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
