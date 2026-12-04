import { Link } from 'react-router-dom'
import { useAgenda } from '../context/AgendaContext.jsx'
import { AlertIcon, CalendarPlusIcon } from './Icons.jsx'

/**
 * Mostra carregamento, erro ou "sem consultas".
 * Retorna null quando há uma consulta para exibir.
 */
export default function AgendaState({ showHomeLink = false }) {
  const { status, error, next, reload } = useAgenda()

  if (status === 'loading') {
    return (
      <div className="skeleton" role="status" aria-live="polite">
        <span className="sr-only">Carregando suas consultas…</span>
        <div className="appt-grid" aria-hidden="true">
          <div className="appt-panel">
            <div className="sk sk--title" />
            <div className="appt-summary sk-card">
              <div className="sk sk--pill" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="sk-row">
                  <div className="sk sk--icon" />
                  <div className="sk-lines">
                    <div className="sk sk--label" />
                    <div className="sk sk--value" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="appt-side">
            <div className="info-box">
              <div className="sk sk--title" />
              <div className="sk sk--value" />
              <div className="sk sk--label" />
            </div>
            <div className="sk sk--btn" />
            <div className="sk sk--btn" />
          </div>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="agenda-state agenda-state--error" role="alert">
        <AlertIcon size={28} />
        <p>{error}</p>
        <button type="button" className="btn btn--primary agenda-state__btn" onClick={reload}>
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!next) {
    return (
      <div className="agenda-state">
        <CalendarPlusIcon size={28} />
        <p>Você não tem consultas agendadas no momento.</p>
        {showHomeLink && (
          <Link to="/inicio" className="btn btn--outline agenda-state__btn">Voltar para o início</Link>
        )}
      </div>
    )
  }

  return null
}
