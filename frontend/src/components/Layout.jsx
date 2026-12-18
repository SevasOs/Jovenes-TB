import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { BRAND, LOGO, MENUS } from '../theme/config.js'
import Icon from './Icon.jsx'
import ProfileMenu from './ProfileMenu.jsx'
import BirthdayAlert from './BirthdayAlert.jsx'
import CompleteProfile from './CompleteProfile.jsx'

// Nombre de la clase de cada pantalla: define qué archivo de theme/pages/ le da color.
const PAGE_CLASS = {
  '/inicio': 'inicio', '/retos': 'retos', '/ranking': 'ranking', '/muro': 'muro', '/galeria': 'galeria',
  '/jugar': 'jugar', '/comite/contenido': 'comite-contenido', '/cuenta': 'cuenta',
  '/comite': 'comite-panel', '/comite/retos': 'comite-retos', '/comite/revision': 'comite-revisar',
  '/comite/puntos': 'comite-puntos', '/comite/usuarios': 'comite-jovenes', '/comite/calendario': 'comite-calendario', '/comite/rankings': 'comite-rankings',
}
const MENU_KEY = 'menu_abierto'

// Recuerda si el menú quedó abierto o cerrado.
function useMenuState() {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(MENU_KEY) !== '0' } catch { return true }
  })
  const toggle = () => {
    setOpen(!open)
    try { localStorage.setItem(MENU_KEY, open ? '0' : '1') } catch { /* sin almacenamiento */ }
  }
  return [open, toggle]
}

// Mide el nombre completo para que el menú abierto tenga justo ese ancho
// y la animación pueda ir de un tamaño al otro.
function useBrandWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(null)
  useLayoutEffect(() => {
    const measure = () => ref.current.offsetWidth && setWidth(ref.current.offsetWidth)
    measure()
    const observer = new ResizeObserver(measure) // cuando cargan la letra o el logo
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  // + márgenes del menú y espacio para la flecha
  return [ref, width && `${width + 48}px`]
}

export default function Layout() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [open, toggle] = useMenuState()
  const [brandRef, openWidth] = useBrandWidth()
  const committee = user.role === 'comite'
  const action = open ? 'Contraer menú' : 'Desplegar menú'

  return (
    <div className={`shell pg-${PAGE_CLASS[pathname.replace(/\/$/, '')]} ${open ? 'menu-abierto' : 'menu-cerrado'}`}
      style={openWidth ? { '--menu-ancho-abierto': openWidth } : undefined}>
      <header className="topbar">
        <strong className="brand">
          {LOGO && <img className="logo" src={LOGO} alt="" />}
          <span>{BRAND}</span>
          {committee && <span className="tag">Comité</span>}
        </strong>
        <ProfileMenu />
      </header>
      {/* Barra inferior en celular; menú lateral desplegable en computador. */}
      <nav className="menu">
        <button type="button" className="menu-toggle" onClick={toggle} aria-expanded={open}
          aria-label={action} title={action}>
          <span className="brand-row" ref={brandRef}>
            <span className="mark">
              {LOGO ? <img className="logo" src={LOGO} alt="" /> : initials(BRAND)}
            </span>
            <span className="name">{BRAND}</span>
          </span>
        </button>
        <button type="button" className="menu-arrow" onClick={toggle} aria-label={action} title={action}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        {committee && <span className="tag">Comité</span>}
        {MENUS[user.role].map(([to, label, icon]) => (
          <NavLink key={to} to={to} end title={label}><Icon name={icon} /><span className="label">{label}</span></NavLink>
        ))}
      </nav>
      <main className="page">
        {committee && pathname !== '/comite/calendario' && <BirthdayAlert />}
        <Outlet />
      </main>
      {!committee && <CompleteProfile />}
    </div>
  )
}

export const initials = (name) => name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
