// Ilustração decorativa do calendário com lápis (inspirada no Figma).
export default function CalendarIllustration({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cal-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f8cff" />
          <stop offset="1" stopColor="#1f5fe0" />
        </linearGradient>
        <linearGradient id="cal-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f1ff" />
          <stop offset="1" stopColor="#c9dbff" />
        </linearGradient>
        <linearGradient id="pencil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ff7a1a" />
        </linearGradient>
      </defs>
      <rect x="12" y="18" width="84" height="80" rx="18" fill="url(#cal-body)" />
      <path d="M12 36a18 18 0 0 1 18-18h48a18 18 0 0 1 18 18v4H12z" fill="url(#cal-top)" />
      <g fill="#2563eb">
        <circle cx="34" cy="58" r="5" /><circle cx="54" cy="58" r="5" /><circle cx="74" cy="58" r="5" />
        <circle cx="34" cy="78" r="5" /><circle cx="54" cy="78" r="5" />
      </g>
      <g transform="rotate(40 86 80)">
        <rect x="78" y="44" width="16" height="50" rx="4" fill="url(#pencil)" />
        <rect x="78" y="38" width="16" height="10" rx="5" fill="#e879c9" />
        <path d="M78 94h16l-8 14z" fill="#fde2c4" />
        <path d="M83.5 103.5h5L86 108z" fill="#1b2d5b" />
      </g>
    </svg>
  )
}
