import { useEffect, useId, useRef, useState } from 'react'
import { AuthError, login } from '../services/authService.js'
import { AlertIcon, EyeIcon, EyeOffIcon, LockIcon, LogInIcon, MailIcon, SpinnerIcon, UserPlusIcon } from './Icons.jsx'
import './LoginForm.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SLOW_SERVER_MS = 4000

function validate({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Informe um e-mail válido, ex.: nome@exemplo.com.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export default function LoginForm({ beforeSuccess, onSuccess, onForgotPassword, onRegister }) {
  const [values, setValues] = useState({ email: '', password: '' })
  const [touched, setTouched] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading
  const [slowServer, setSlowServer] = useState(false)
  const [formError, setFormError] = useState('')
  const abortRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const id = useId()

  useEffect(() => () => abortRef.current?.abort(), [])

  const errors = validate(values)
  const showError = (field) => touched[field] && errors[field]

  function handleChange(e) {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (formError) setFormError('')
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setTouched({ email: true, password: true })
    if (errors.email) return emailRef.current?.focus()
    if (errors.password) return passwordRef.current?.focus()

    setStatus('loading')
    setFormError('')
    const slowTimer = setTimeout(() => setSlowServer(true), SLOW_SERVER_MS)
    abortRef.current = new AbortController()

    try {
      const session = await login(values, { signal: abortRef.current.signal })
      // Já busca as consultas antes de trocar de tela, para a Home abrir pronta
      await beforeSuccess?.()
      onSuccess?.(session)
    } catch (error) {
      if (error.name === 'AbortError') return
      setFormError(error instanceof AuthError ? error.message : 'Ocorreu um erro inesperado. Tente novamente.')
      setValues((v) => ({ ...v, password: '' }))
      passwordRef.current?.focus()
    } finally {
      clearTimeout(slowTimer)
      setSlowServer(false)
      setStatus('idle')
    }
  }

  const loading = status === 'loading'
  const emailErrorId = `${id}-email-error`
  const passwordErrorId = `${id}-password-error`

  return (
    <section className="login-card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="login-card__title">Acesse sua conta</h2>
      <p className="login-card__subtitle">Informe seus dados para entrar no Atende Você</p>

      <form className="login-form" onSubmit={handleSubmit} noValidate aria-busy={loading}>
        <div className={`field ${showError('email') ? 'field--error' : ''}`}>
          <label htmlFor={`${id}-email`} className="field__label">E-mail</label>
          <div className="field__control">
            <MailIcon className="field__icon" size={18} />
            <input
              ref={emailRef}
              id={`${id}-email`}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="Digite seu e-mail"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
              required
              aria-invalid={Boolean(showError('email'))}
              aria-describedby={showError('email') ? emailErrorId : undefined}
            />
          </div>
          {showError('email') && (
            <p id={emailErrorId} className="field__error">{errors.email}</p>
          )}
        </div>

        <div className={`field ${showError('password') ? 'field--error' : ''}`}>
          <label htmlFor={`${id}-password`} className="field__label">Senha</label>
          <div className="field__control">
            <LockIcon className="field__icon" size={18} />
            <input
              ref={passwordRef}
              id={`${id}-password`}
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
              required
              aria-invalid={Boolean(showError('password'))}
              aria-describedby={showError('password') ? passwordErrorId : undefined}
            />
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showPassword}
              aria-controls={`${id}-password`}
            >
              {showPassword ? <EyeIcon size={18} /> : <EyeOffIcon size={18} />}
            </button>
          </div>
          {showError('password') && (
            <p id={passwordErrorId} className="field__error">{errors.password}</p>
          )}
          <a
            href="#esqueci-senha"
            className="login-form__forgot"
            onClick={(e) => {
              e.preventDefault()
              onForgotPassword?.()
            }}
          >
            Esqueci minha senha
          </a>
        </div>

        <div aria-live="polite" className="login-form__live">
          {formError && (
            <p className="login-form__alert" role="alert">
              <AlertIcon size={18} />
              <span>{formError}</span>
            </p>
          )}
          {slowServer && (
            <p className="login-form__info">O servidor está iniciando, isso pode levar até 1 minuto…</p>
          )}
        </div>

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? <SpinnerIcon size={18} /> : <LogInIcon size={18} />}
          <span>{loading ? 'Entrando…' : 'Entrar'}</span>
        </button>

        <button type="button" className="btn btn--outline" onClick={onRegister} disabled={loading}>
          <UserPlusIcon size={18} />
          <span>Ainda não tenho cadastro</span>
        </button>
      </form>
    </section>
  )
}
