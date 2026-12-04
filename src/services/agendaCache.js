import { getPatientAgenda } from './agendaService.js'
import { API_URL } from './http.js'

// Cache da agenda do paciente: guarda em memória e no sessionStorage, para que
// Home e Acompanhamento abram na hora (inclusive após recarregar a página).
const CACHE_KEY = 'atendeVoce.agenda'
let inFlight = null

export function readCachedAgenda() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw).appointments : null
  } catch {
    return null
  }
}

function writeCache(appointments) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ appointments, savedAt: Date.now() }))
  } catch {
    // sessionStorage indisponível (modo privado, cota): segue só com a resposta em memória
  }
}

export function clearAgendaCache() {
  inFlight = null
  try {
    sessionStorage.removeItem(CACHE_KEY)
  } catch {
    // ignora
  }
}

/**
 * Busca a agenda e atualiza o cache. Chamadas simultâneas reaproveitam a mesma
 * requisição (ex.: a busca iniciada no login e a da Home).
 */
export function fetchAgenda() {
  if (!inFlight) {
    inFlight = getPatientAgenda()
      .then((appointments) => {
        writeCache(appointments)
        return appointments
      })
      .finally(() => {
        inFlight = null
      })
  }
  return inFlight
}

/**
 * Busca a agenda logo após o login, esperando no máximo `timeoutMs`.
 * Nunca rejeita: se demorar ou falhar, a Home faz a busca normalmente.
 */
export function prefetchAgenda(timeoutMs = 15_000) {
  const request = fetchAgenda().catch(() => null)
  const timeout = new Promise((resolve) => setTimeout(resolve, timeoutMs, null))
  return Promise.race([request, timeout])
}

/**
 * "Acorda" o backend (plano gratuito do Render hiberna) enquanto a pessoa
 * preenche o login. A resposta é ignorada; só serve para iniciar o servidor.
 */
let warmedUp = false
export function warmUpServer() {
  if (warmedUp) return
  warmedUp = true
  fetch(`${API_URL}/service`, { credentials: 'omit', cache: 'no-store' }).catch(() => {})
}
