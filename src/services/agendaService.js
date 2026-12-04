import { API_URL, HttpError } from './http.js'

/**
 * Busca a agenda do paciente logado (GET /service).
 * Usa o cookie de sessão criado no login (credentials: 'include').
 * Retorna as consultas ordenadas da mais próxima para a mais distante.
 */
export async function getPatientAgenda({ signal } = {}) {
  let response
  try {
    response = await fetch(`${API_URL}/service`, {
      headers: { Accept: 'application/json' },
      credentials: 'include',
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new HttpError('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.')
  }

  if (response.status === 401 || response.status === 403) {
    throw new HttpError('Sua sessão expirou. Entre novamente.', response.status)
  }
  if (response.status === 404) return []
  if (!response.ok) {
    throw new HttpError('Não foi possível carregar suas consultas. Tente novamente em instantes.', response.status)
  }

  const data = await response.json()
  const list = Array.isArray(data) ? data : [data]
  return list
    .filter(Boolean)
    .map((item) => ({ ...item, guidelines: Array.isArray(item.guidelines) ? item.guidelines : [] }))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
}
