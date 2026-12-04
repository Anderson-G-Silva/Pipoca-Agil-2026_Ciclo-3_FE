import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { getSession, logout as clearSession } from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession)
  const [notice, setNotice] = useState('')

  const signIn = useCallback((newSession) => {
    setNotice('')
    setSession(newSession)
  }, [])

  const signOut = useCallback((message = '') => {
    clearSession()
    setNotice(message)
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, notice, signIn, signOut }), [session, notice, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
