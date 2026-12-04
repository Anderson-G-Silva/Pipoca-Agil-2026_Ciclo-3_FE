import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agendaFacil.a11y'
const MIN_SCALE = 0.875
const MAX_SCALE = 1.5
const STEP = 0.125

function readPrefs() {
  try {
    return { fontScale: 1, highContrast: false, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return { fontScale: 1, highContrast: false }
  }
}

/** Controla o tamanho da fonte (A- / A+) e o modo de alto contraste. */
export function useAccessibility() {
  const [prefs, setPrefs] = useState(readPrefs)

  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = `${prefs.fontScale * 100}%`
    root.classList.toggle('high-contrast', prefs.highContrast)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const increaseFont = useCallback(
    () => setPrefs((p) => ({ ...p, fontScale: Math.min(MAX_SCALE, p.fontScale + STEP) })),
    [],
  )
  const decreaseFont = useCallback(
    () => setPrefs((p) => ({ ...p, fontScale: Math.max(MIN_SCALE, p.fontScale - STEP) })),
    [],
  )
  const toggleContrast = useCallback(() => setPrefs((p) => ({ ...p, highContrast: !p.highContrast })), [])

  return {
    ...prefs,
    canIncrease: prefs.fontScale < MAX_SCALE,
    canDecrease: prefs.fontScale > MIN_SCALE,
    increaseFont,
    decreaseFont,
    toggleContrast,
  }
}
