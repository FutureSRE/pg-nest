import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { authService } from '@/services/authService'

const SESSION_KEY = 'pgnest.session'

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

function persist(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
}

/** Demo-only session handling. Phase 2 will store a JWT issued by the Node.js API. */
export default function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)
  // Where protected pages should send the user after an intentional sign-out (instead of the login page).
  const [signedOutTo, setSignedOutTo] = useState(null)

  const login = useCallback(async (email, password) => {
    const result = await authService.login(email, password)
    persist(result)
    setSignedOutTo(null)
    setSession(result)
    return result.user
  }, [])

  const register = useCallback(async (data) => {
    const result = await authService.register(data)
    persist(result)
    setSignedOutTo(null)
    setSession(result)
    return result.user
  }, [])

  const logout = useCallback((redirectTo = null) => {
    persist(null)
    setSignedOutTo(typeof redirectTo === 'string' ? redirectTo : null)
    setSession(null)
  }, [])

  const updateUser = useCallback((changes) => {
    setSession((current) => {
      if (!current) return current
      const next = { ...current, user: { ...current.user, ...changes } }
      persist(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ user: session?.user ?? null, isAuthenticated: Boolean(session), signedOutTo, login, register, logout, updateUser }),
    [session, signedOutTo, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
