import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import AgendaState from '../components/AgendaState.jsx'
import AppointmentSummary, { StatusBadge } from '../components/AppointmentSummary.jsx'
import CalendarIllustration from '../components/CalendarIllustration.jsx'
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  CalendarListIcon,
  CalendarXIcon,
  CheckCircleIcon,
  CheckFilledIcon,
  ClipboardCheckIcon,
  HourglassIcon,
  InfoIcon,
} from '../components/Icons.jsx'
import { useAgenda } from '../context/AgendaContext.jsx'
import './AppPages.css'

const STATUSES = [
  { label: 'Consulta agendada', variant: 'scheduled', icon: CalendarCheckIcon },
  { label: 'Check-in realizado', variant: 'checkin', icon: ClipboardCheckIcon },
  { label: 'Em atendimento', variant: 'progress', icon: HourglassIcon },
  { label: 'Consulta Concluída', variant: 'done', icon: CheckCircleIcon },
  { label: 'Consulta Cancelada', variant: 'canceled', icon: CalendarXIcon },
]

export default function AppointmentDetailsPage() {
  const { next } = useAgenda()
  const navigate = useNavigate()
  const titleRef = useRef(null)

  // Leva o foco para o título ao abrir a página (ajuda leitores de tela)
  useEffect(() => titleRef.current?.focus(), [])

  return (
    <main id="conteudo" className="app-page">
      <div className="app-page__inner">
        <button type="button" className="back-btn" onClick={() => navigate('/inicio')}>
          <ArrowLeftIcon size={18} />
          Voltar
        </button>

        <header className="page-heading">
          <h1 className="page-heading__title" ref={titleRef} tabIndex={-1}>Acompanhamento de consulta</h1>
          <p className="page-heading__subtitle">Confira os detalhes e acompanhe a situação do seu atendimento</p>
        </header>

        <AgendaState showHomeLink />

        {next && (
          <>
            <div className="appt-grid">
              <section className="appt-panel" aria-labelledby="appt-data-title">
                <h2 id="appt-data-title" className="appt-panel__title">
                  <CalendarListIcon size={22} />
                  Dados da consulta
                </h2>
                <div className="appt-panel__body">
                  <AppointmentSummary appointment={next} />
                  <CalendarIllustration className="appt-panel__art" />
                </div>
              </section>

              <aside className="appt-side" aria-label="Situação e orientações">
                <section className="info-box" aria-labelledby="status-title">
                  <h2 id="status-title" className="info-box__title">
                    <InfoIcon size={28} />
                    Situação da consulta
                  </h2>
                  <p className="info-box__strong">Sua consulta está agendada.</p>
                  <p>Acompanhe esta página para verificar possíveis alterações no seu atendimento.</p>
                </section>

                <section className="prep-card" aria-labelledby="prep-title">
                  <div className="prep-card__head">
                    <CalendarListIcon size={30} />
                    <div>
                      <h2 id="prep-title" className="prep-card__title">Como se preparar</h2>
                      <p className="prep-card__subtitle">Orientações para um atendimento seguro e eficiente</p>
                    </div>
                  </div>
                  {next.guidelines.length > 0 ? (
                    <ul className="prep-card__list">
                      {next.guidelines.map((item) => (
                        <li key={item}>
                          <CheckFilledIcon size={18} className="prep-card__check" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="prep-card__empty">Nenhuma orientação especial para esta consulta.</p>
                  )}
                </section>

                <section className="info-box info-box--compact" aria-labelledby="important-title">
                  <h2 id="important-title" className="info-box__title info-box__title--sm">
                    <InfoIcon size={22} />
                    Importante
                  </h2>
                  <p>
                    As informações podem ser atualizadas pela unidade de atendimento. Consulte esta tela sempre que
                    precisar.
                  </p>
                </section>
              </aside>
            </div>

            <section className="status-legend" aria-labelledby="legend-title">
              <h2 id="legend-title" className="status-legend__title">Possíveis status da consulta</h2>
              <ul className="status-legend__list">
                {STATUSES.map(({ label, variant, icon }) => (
                  <li key={label}>
                    <StatusBadge variant={variant} icon={icon}>{label}</StatusBadge>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
