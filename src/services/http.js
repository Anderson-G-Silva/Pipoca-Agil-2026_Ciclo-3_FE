export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class HttpError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

/** Erro de sessão expirada / não autenticado. */
export const isAuthError = (error) => error instanceof HttpError && [401, 403].includes(error.status)
