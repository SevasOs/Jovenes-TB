// Foto de la esquina superior derecha y la tarjeta que se despliega.
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useFetch } from '../api/useFetch.js'
import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import ProfilePhoto from './ProfilePhoto.jsx'
import { usePhotos } from './photos.js'

// Puntos y posición: se consultan cada vez que se abre la tarjeta.
function Summary() {
  const { data } = useFetch('/me/dashboard')
  return (
    <dl className="profile-summary">
      <div><dt>Puntos</dt><dd>{data?.points ?? '…'}</dd></div>
      <div><dt>Posición</dt><dd>{data ? (data.position ?? '—') : '…'}</dd></div>
    </dl>
  )
}

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const photo = usePhotos()[user.id]
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)

  // Se cierra al cambiar de pantalla.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  // Se cierra al tocar fuera o con la tecla Escape.
  useEffect(() => {
    if (!open) return
    const outside = (e) => !root.current.contains(e.target) && setOpen(false)
    const escape = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      trigger.current.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="profile" ref={root}>
      <button type="button" ref={trigger} className="profile-trigger" onClick={() => setOpen(!open)}
        aria-expanded={open} aria-label="Abrir mi perfil" title="Mi perfil">
        <Avatar name={user.full_name} src={photo} />
      </button>

      <div className={`profile-card ${open ? 'open' : ''}`} role="dialog" aria-label="Mi perfil">
        {open && (
          <>
            <header>
              <strong>{user.full_name}</strong>
              <small>@{user.username} · {user.role === 'comite' ? 'Comité' : user.group_name}</small>
            </header>
            <ProfilePhoto />
            {user.role === 'joven' && <Summary />}
            <nav>
              <Link to="/cuenta" onClick={() => setOpen(false)}><Icon name="user" size={18} />Mi cuenta</Link>
              <Link to="/ranking" onClick={() => setOpen(false)}><Icon name="podium" size={18} />Ver ranking</Link>
              <button type="button" onClick={logout}><Icon name="exit" size={18} />Cerrar sesión</button>
            </nav>
          </>
        )}
      </div>
    </div>
  )
}
