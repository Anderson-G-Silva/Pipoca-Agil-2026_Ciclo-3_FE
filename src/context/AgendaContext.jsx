import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchAgenda, readCachedAgenda } from '../services/agendaCache.js'
import { isAuthError } from '../services/http.js'
import { useAuth } from './AuthContext.jsx'

// oxlint-disable-next-line react/only-export-components
export const AgendaContext = createContext(null)

function initialState() {
  const cached = readCachedAgenda()
  return cached
    ? { status: 'success', appointments: cached, error: '' }
    : { status: 'loading', appointments: [], error: '' }
}

/**
 * Compartilha a agenda do paciente entre Home e Acompanhamento.
 * Mostra na hora o que já está em cache (buscado no login) e atualiza em segundo plano.
 */
export function AgendaProvider({ children }) {
  const { signOut } = useAuth()
  const [state, setState] = useState(initialState)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    fetchAgenda()
      .then((appointments) => active && setState({ status: 'success', appointments, error: '' }))
      .catch((error) => {
        if (!active) return
        if (isAuthError(error)) return signOut(error.message)
        // Se já há dados em cache, mantém a tela e não mostra erro
        setState((s) => (s.status === 'success' ? s : { status: 'error', appointments: [], error: error.message }))
      })
    return () => {
      active = false
    }
  }, [reloadKey, signOut])

  const reload = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading', error: '' }))
    setReloadKey((k) => k + 1)
  }, [])

  const value = useMemo(() => {
    const next = state.appointments[0] ?? null
    return { ...state, next, patientName: next?.patientName ?? '', reload }
  }, [state, reload])

  return <AgendaContext.Provider value={value}>{children}</AgendaContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAgenda() {
  const ctx = useContext(AgendaContext)
  if (!ctx) throw new Error('useAgenda deve ser usado dentro de <AgendaProvider>')
  return ctx
}
