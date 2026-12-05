import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AgendaState from '../components/AgendaState.jsx'
import AppointmentSummary from '../components/AppointmentSummary.jsx'
import CalendarIllustration from '../components/CalendarIllustration.jsx'
import {
  ArrowRightIcon,
  BriefcaseMedicalIcon,
  CalendarPlusIcon,
  CalendarXIcon,
  CalendarListIcon,
  HelpCircleIcon,
  InfoIcon,
  UserPlusIcon,
} from '../components/Icons.jsx'
import { useAgenda } from '../context/AgendaContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { firstName, welcomeWord } from '../utils/people.js'
import './AppPages.css'

const SERVICES = [
  { label: 'Agendar Consulta', icon: CalendarPlusIcon },
  { label: 'Minhas Consultas', icon: BriefcaseMedicalIcon },
  { label: 'Meus Profissionais', icon: UserPlusIcon },
  { label: 'Ajuda e Suporte', icon: HelpCircleIcon },
]

export default function HomePage() {
  const { next, patientName: agendaName } = useAgenda()
  const { session } = useAuth()
  // Nome vindo do login (userName); se o backend não enviar, usa o nome do paciente da agenda
  const patientName = session?.userName || agendaName
  const navigate = useNavigate()
  const [notice, setNotice] = useState('')
  const soon = (what) => setNotice(`${what} estará disponível em breve.`)

  const name = firstName(patientName)

  return (
    <main id="conteudo" className="app-page">
      <div className="app-page__inner">
        <header className="page-heading">
          <h1 className="page-heading__title">{name ? `Olá, ${name.toUpperCase()}!` : 'Olá!'}</h1>
          <p className="page-heading__subtitle">
            {patientName ? welcomeWord(patientName) : 'Boas-vindas'} ao Atende Você. Aqui você
            acompanha suas consultas e atendimentos.
          </p>
        </header>

        {notice && <p className="page-notice" role="status">{notice}</p>}

        <AgendaState />

        {next && (
          <div className="appt-grid">
            <section className="appt-panel" aria-labelledby="next-appt-title">
              <h2 id="next-appt-title" className="appt-panel__title">
                <CalendarListIcon size={22} />
                Sua próxima consulta
              </h2>
              <div className="appt-panel__body">
                <AppointmentSummary appointment={next} />
                <CalendarIllustration className="appt-panel__art" />
              </div>
            </section>

            <aside className="appt-side" aria-label="Situação e ações da consulta">
              <section className="info-box" aria-labelledby="status-title">
                <h2 id="status-title" className="info-box__title">
                  <InfoIcon size={28} />
                  Situação da consulta
                </h2>
                <p className="info-box__strong">Sua consulta está agendada.</p>
                <p>Acompanhe esta página para verificar possíveis alterações no seu atendimento.</p>
              </section>

              <button type="button" className="btn btn--primary btn--split" onClick={() => navigate('/consulta')}>
                <CalendarListIcon size={20} />
                <span>Ver detalhes da consulta</span>
                <ArrowRightIcon size={20} />
              </button>
              <button type="button" className="btn btn--outline btn--split" onClick={() => soon('O cancelamento de consulta')}>
                <CalendarXIcon size={20} />
                <span>Cancelar consulta</span>
                <ArrowRightIcon size={20} />
              </button>
            </aside>
          </div>
        )}

        <section className="services" aria-labelledby="services-title">
          <h2 id="services-title" className="services__title">Outros serviços</h2>
          <ul className="services__list">
            {SERVICES.map(({ label, icon: Icon }) => (
              <li key={label}>
                <button type="button" className="service-card" onClick={() => soon(label)}>
                  <Icon size={26} />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
