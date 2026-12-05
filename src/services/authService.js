import { clearAgendaCache } from './agendaCache.js'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const LOGIN_PATH = '/user/api/auth/login'
const SESSION_KEY = 'agendaFacil.session'
const REQUEST_TIMEOUT_MS = 70_000 // o backend no Render pode levar ~1 min para "acordar"

export class AuthError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'AuthError'
    this.status = status
  }
}

/**
 * Autentica o usuário no backend.
 * O backend responde 200 (sem corpo) e cria uma sessão via cookie (JSESSIONID).
 * Por isso a requisição usa credentials: 'include'.
 */
export async function login({ email, password }, { signal } = {}) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(new DOMException('timeout', 'TimeoutError')), REQUEST_TIMEOUT_MS)
  const onExternalAbort = () => controller.abort(signal.reason)
  signal?.addEventListener('abort', onExternalAbort)

  let response
  try {
    response = await fetch(`${API_URL}${LOGIN_PATH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: email.trim(), password }),
      signal: controller.signal,
    })
  } catch (error) {
    if (controller.signal.reason?.name === 'TimeoutError') {
      throw new AuthError('O servidor demorou para responder. Tente novamente em instantes.')
    }
    if (error.name === 'AbortError') throw error
    // Falha de rede ou bloqueio de CORS (o navegador não informa qual dos dois)
    console.error('[login] Falha de rede/CORS ao chamar', `${API_URL}${LOGIN_PATH}`, error)
    throw new AuthError('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.')
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', onExternalAbort)
  }

  if (response.ok) {
    // O backend devolve os dados do usuário (LoginResponse). Se vier vazio, segue só com o e-mail.
    const user = await readJson(response)
    const session = {
      email: user?.email ?? email.trim(),
      // Ignora se o backend mandar o e-mail no lugar do nome
      userName: user?.userName && !user.userName.includes('@') ? user.userName : '',
      userType: user?.userType ?? '',
      userId: user?.id ?? '',
      patientId: user?.patientId ?? '',
      loggedAt: new Date().toISOString(),
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
  }

  // O backend responde 403 (ou 401) quando o e-mail ou a senha estão errados
  if ([400, 401, 403].includes(response.status)) {
    throw new AuthError('E-mail ou senha inválidos. Confira os dados e tente novamente.', response.status)
  }

  // 404/405: a requisição não chegou ao backend (ex.: proxy ou rewrite ausente no servidor do front)
  if ([404, 405].includes(response.status)) {
    console.error(`[login] ${response.status} em ${response.url}. Verifique o proxy/rewrite para o backend.`)
    throw new AuthError(
      'Não foi possível acessar o serviço de login (erro de configuração do servidor). Tente novamente mais tarde.',
      response.status,
    )
  }

  throw new AuthError('Ocorreu um erro no servidor. Tente novamente em instantes.', response.status)
}

async function readJson(response) {
  try {
    const text = await response.text()
    return text ? JSON.parse(text) : null
  } catch {
    return null
  }
}

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
  clearAgendaCache()
}
