// Bloques que se repiten en el inicio de jóvenes y en el del comité.
// Los colores de cada bloque están en theme/pages/inicio-bloques.css y comite-panel-bloques.css
import { Link } from 'react-router-dom'
import { useFetch } from '../../api/useFetch.js'
import Avatar from '../Avatar.jsx'
import Icon from '../Icon.jsx'
import { Status } from '../ui.jsx'
import { usePhotos } from '../photos.js'
import { CHALLENGE_ICONS } from '../../theme/config.js'
import { byDeadline, dueInfo, isRecent, timeAgo } from './helpers.js'

// Caja con título y un enlace opcional a la derecha. `name` elige sus colores.
export function Block({ name, title, to, link, className = '', children }) {
  return (
    <section className={`block ${name} ${className}`}>
      <header className="block-head">
        <h2>{title}</h2>
        {to && <Link to={to}>{link}</Link>}
      </header>
      {children}
    </section>
  )
}

// Los cinco primeros del ranking; si el joven está más abajo, se añade su fila.
export function TopRanking({ myId, className }) {
  const { data, error } = useFetch('/ranking')
  const photos = usePhotos()
  const rows = data?.rows ?? []
  const top = rows.slice(0, 5)
  const mine = myId && !top.some((r) => r.user_id === myId) ? rows.find((r) => r.user_id === myId) : null

  const row = (r) => (
    <li key={r.user_id} className={`top-row ${r.user_id === myId ? 'me' : ''}`}>
      <span className="pos">{r.position}</span>
      <Avatar name={r.full_name} src={photos[r.user_id]} />
      <span className="grow name">{r.full_name}</span>
      <strong className="pts">{r.points}</strong>
    </li>
  )

  return (
    <Block name="top" title="Los primeros" to="/ranking" link="Ver ranking" className={className}>
      <Status data={data} error={error} />
      {data && top.every((r) => r.points === 0) && (
        <p className="block-empty">Nadie tiene puntos todavía. Completa un reto para abrir el ranking.</p>
      )}
      {data && top.some((r) => r.points > 0) && (
        <ol className="top-list">
          {top.map(row)}
          {mine && <li className="top-gap" aria-hidden="true">···</li>}
          {mine && row(mine)}
        </ol>
      )}
    </Block>
  )
}

// Retos que el joven puede hacer ahora. El botón lleva al juego si es cuestionario o sopa.
export function OpenChallenges({ className }) {
  const challenges = useFetch('/challenges')
  const activities = useFetch('/activities') // sin el módulo, todo se ve como reto normal
  const kinds = Object.fromEntries((activities.data ?? []).map((a) => [a.challenge_id, a.kind]))
  const open = (challenges.data ?? [])
    .filter((c) => c.my_status === 'disponible' || c.my_status === 'rechazado')
    .sort(byDeadline)
  const BUTTON = { cuestionario: 'Empezar', sopa: 'Jugar', crucigrama: 'Jugar', palabra: 'Jugar', ahorcado: 'Jugar', parejas: 'Jugar', completar: 'Jugar' }

  return (
    <Block name="retos" title="Retos para ti" to="/retos" link={open.length > 4 ? `Ver los ${open.length}` : 'Ver todos'}
      className={className}>
      <Status data={challenges.data} error={challenges.error} />
      {challenges.data && open.length === 0 && (
        <p className="block-empty">Estás al día: no tienes retos pendientes. Cuando el comité publique uno nuevo, aparecerá aquí.</p>
      )}
      {open.length > 0 && (
        <ul>
          {open.slice(0, 4).map((c) => {
            const due = dueInfo(c.due_date)
            const kind = kinds[c.id]
            return (
              <li key={c.id} className="reto-item">
                <span className="reto-icon"><Icon name={CHALLENGE_ICONS[c.challenge_type] ?? 'flag'} /></span>
                <span className="grow">
                  <strong className="reto-title">{c.title}</strong>
                  <small className="reto-meta">
                    <span className="pts-badge">+{c.points} pts</span>
                    {c.my_status === 'rechazado' && <span>Puedes reenviarlo</span>}
                    {due && <span className={due.urgent ? 'urgent' : ''}>{due.text}</span>}
                  </small>
                </span>
                <Link className="reto-go" to={kind ? `/jugar?reto=${c.id}` : '/retos'}>
                  {BUTTON[kind] ?? 'Abrir'}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Block>
  )
}

// Anuncios del muro: el último destacado y los demás en lista corta.
export function News({ className }) {
  const { data, error } = useFetch('/posts')
  const [first, ...others] = data ?? []
  return (
    <Block name="anuncios" title="Anuncios" to="/muro" link="Ir al muro" className={className}>
      <Status data={data} error={error} />
      {data?.length === 0 && <p className="block-empty">Todavía no hay anuncios. El comité los publica en el muro.</p>}
      {first && (
        <article className="news-featured">
          <div className="news-meta">
            {isRecent(first.created_at) && <span className="news-new">Nuevo</span>}
            <small>{timeAgo(first.created_at)}</small>
          </div>
          <h3>{first.title}</h3>
          <p className="pre">{first.body}</p>
        </article>
      )}
      {others.length > 0 && (
        <ul>
          {others.slice(0, 3).map((p) => (
            <li key={p.id} className="news-item">
              <Link to="/muro" className="grow">{p.title}</Link>
              <small>{timeAgo(p.created_at)}</small>
            </li>
          ))}
        </ul>
      )}
    </Block>
  )
}
