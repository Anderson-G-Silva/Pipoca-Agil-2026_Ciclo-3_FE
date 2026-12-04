import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LoginForm from '../components/LoginForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { prefetchAgenda, warmUpServer } from '../services/agendaCache.js'
// Foto do casal exportada do Figma
import heroImage from '../assets/hero-login.png'
import './LoginPage.css'

export default function LoginPage() {
  const { signIn, notice: authNotice } = useAuth()
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const message = notice || authNotice

  // Acorda o servidor enquanto a pessoa preenche o formulário
  useEffect(() => warmUpServer(), [])

  return (
    <main id="conteudo" className="login-page">
      {/* Formas de fundo azul-claro do Figma ("background login 1") */}
      <svg className="login-page__bg" viewBox="0 0 1440 920" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path
          className="login-page__blob login-page__blob--top"
          d="M860 0C872 40 905 66 975 70C1100 77 1240 64 1330 92C1395 112 1425 150 1440 185V0Z"
        />
        <path
          className="login-page__blob login-page__blob--left"
          d="M0 330C60 300 120 292 175 305C250 322 300 372 385 378C450 382 495 352 560 358C650 366 720 405 800 410C880 414 960 380 1040 392C1110 402 1160 440 1200 470V920H0Z"
        />
      </svg>
      <div className="login-page__inner">
        <section className="hero" aria-labelledby="hero-title">
          <h1 id="hero-title" className="hero__title">
            Cuidar de você <br />
            pode ser <strong>mais simples</strong>
          </h1>
          <p className="hero__subtitle">Agende seu Clínico Geral de forma prática, segura e acessível</p>
          <img
            className="hero__image"
            src={heroImage}
            alt="Casal de idosos sorrindo e abraçados"
            width="884"
            height="637"
            decoding="async"
          />
        </section>

        <div className="login-page__form">
          <LoginForm
            beforeSuccess={() => prefetchAgenda()}
            onSuccess={(session) => {
              signIn(session)
              navigate('/inicio', { replace: true })
            }}
            onForgotPassword={() => setNotice('A recuperação de senha estará disponível em breve.')}
            onRegister={() => setNotice('A tela de cadastro estará disponível em breve.')}
          />
          {message && (
            <p className="login-page__notice" role="status">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
