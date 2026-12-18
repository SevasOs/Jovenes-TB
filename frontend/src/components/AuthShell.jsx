import { useLocation } from 'react-router-dom'
// Marco de las pantallas sin sesión: portada con podio + formulario.
import { BRAND, LOGO, SLOGAN } from '../theme/config.js'

export default function AuthShell({ children }) {
  const page = useLocation().pathname.startsWith('/registro') ? 'registro' : 'login'
  return (
    <main className={`auth pg-${page}`}>
      <section className="cover">
        {LOGO && <img className="logo" src={LOGO} alt="" />}
        <p className="brand">{BRAND}</p>
        <p className="slogan">{SLOGAN}</p>
        <div className="steps" aria-hidden="true">
          <span>2</span><span>1</span><span>3</span>
        </div>
      </section>
      <section className="sheet">{children}</section>
    </main>
  )
}
