import { formatDateTime, formatSpecialty, isoDateTime } from '../utils/format.js'
import { doctorTitle } from '../utils/people.js'
import { CalendarCheckIcon, CalendarIcon, DoctorIcon, MapPinIcon, StethoscopeIcon } from './Icons.jsx'
import './AppointmentSummary.css'

// Unidade de atendimento: texto fixo conforme o Figma (a API ainda não envia esse dado).
const CARE_UNIT = {
  name: 'Unidade Básica de Saúde Central.',
  address: 'Rua das Flores, 120 — Centro, Rio Claro — SP, CEP 13500-000',
}

export function StatusBadge({ children = 'Consulta agendada', variant = 'scheduled', icon: Icon = CalendarCheckIcon }) {
  return (
    <span className={`status-badge status-badge--${variant}`}>
      <Icon size={16} />
      {children}
    </span>
  )
}

/** Cartão branco com data, profissional, especialidade e unidade. */
export default function AppointmentSummary({ appointment }) {
  const { date, time, doctorName, specialty } = appointment

  return (
    <div className="appt-summary">
      <StatusBadge />
      <dl className="appt-summary__list">
        <div className="appt-summary__row">
          <CalendarIcon className="appt-summary__icon" size={20} />
          <div>
            <dt>Data e horário</dt>
            <dd><time dateTime={isoDateTime(date, time)}>{formatDateTime(date, time)}</time></dd>
          </div>
        </div>
        <div className="appt-summary__row">
          <DoctorIcon className="appt-summary__icon" size={20} />
          <div>
            <dt>Profissional</dt>
            <dd>{doctorTitle(doctorName)}</dd>
          </div>
        </div>
        <div className="appt-summary__row">
          <StethoscopeIcon className="appt-summary__icon" size={20} />
          <div>
            <dt>Especialidade</dt>
            <dd>{formatSpecialty(specialty)}</dd>
          </div>
        </div>
        <div className="appt-summary__row">
          <MapPinIcon className="appt-summary__icon" size={20} />
          <div>
            <dt>Unidade de atendimento</dt>
            <dd>
              {CARE_UNIT.name}
              <span className="appt-summary__address">{CARE_UNIT.address}</span>
            </dd>
          </div>
        </div>
      </dl>
    </div>
  )
}
