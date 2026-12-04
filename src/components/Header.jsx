import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { firstName } from '../utils/people.js'
import { AccessibilityIcon, ChevronDownIcon, ContrastIcon, HeartIcon, LogOutIcon, UserIcon } from './Icons.jsx'
import './Header.css'

/** Fecha um popover com Esc ou com clique fora dele. */
function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open, setOpen, ref])
}

export default function Header({ a11y, brand = 'Atende Você', showLogo = false, userName, onLogout }) {
  const [helpOpen, setHelpOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const helpRef = useRef(null)
  const menuRef = useRef(null)
  useDismiss(helpOpen, setHelpOpen, helpRef)
  useDismiss(menuOpen, setMenuOpen, menuRef)

  const isPrivate = Boolean(onLogout)
  const greetingName = userName ? firstName(userName) : ''

  return (
    <header className="header">
      <div className="header__inner">
        <Link to={isPrivate ? '/inicio' : '/'} className="brand" aria-label={`${brand}, página inicial`}>
          {showLogo && <HeartIcon size={28} />}
          <span className="brand__name">{brand}</span>
        </Link>

        <nav className="a11y-bar" aria-label="Recursos de acessibilidade e conta">
          <div className="a11y-help" ref={helpRef}>
            <button
              type="button"
              className="a11y-bar__btn a11y-bar__btn--plain"
              aria-expanded={helpOpen}
              aria-controls="a11y-help-panel"
              onClick={() => setHelpOpen((o) => !o)}
            >
              <AccessibilityIcon size={18} />
              <span className="a11y-bar__label">Acessibilidade</span>
            </button>
            {helpOpen && (
              <div id="a11y-help-panel" className="a11y-help__panel" role="dialog" aria-label="Ajuda de acessibilidade">
                <ul>
                  <li>Use <strong>A−</strong> e <strong>A+</strong> para diminuir ou aumentar o texto.</li>
                  <li>Ative o <strong>Alto contraste</strong> para melhorar a leitura.</li>
                  <li>Navegue pelo teclado com <kbd>Tab</kbd> e <kbd>Shift</kbd>+<kbd>Tab</kbd>.</li>
                </ul>
              </div>
            )}
          </div>

          <div className="a11y-bar__group" role="group" aria-label="Tamanho do texto">
            <button
              type="button"
              className="a11y-bar__font"
              onClick={a11y.decreaseFont}
              disabled={!a11y.canDecrease}
              aria-label="Diminuir tamanho do texto"
            >
              A−
            </button>
            <button
              type="button"
              className="a11y-bar__font"
              onClick={a11y.increaseFont}
              disabled={!a11y.canIncrease}
              aria-label="Aumentar tamanho do texto"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            className="a11y-bar__btn a11y-bar__btn--outline"
            aria-pressed={a11y.highContrast}
            onClick={a11y.toggleContrast}
          >
            <ContrastIcon size={18} />
            <span className="a11y-bar__label">Alto contraste</span>
          </button>

          {isPrivate && (
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-menu__btn"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-controls="user-menu-list"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span className="user-menu__avatar"><UserIcon size={20} /></span>
                <span className="user-menu__name">{greetingName ? `Olá, ${greetingName}` : 'Minha conta'}</span>
                <ChevronDownIcon size={18} className="user-menu__chevron" />
              </button>
              {menuOpen && (
                <ul id="user-menu-list" className="user-menu__list" role="menu">
                  <li role="none">
                    <button type="button" role="menuitem" className="user-menu__item" onClick={onLogout}>
                      <LogOutIcon size={18} />
                      Sair
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
