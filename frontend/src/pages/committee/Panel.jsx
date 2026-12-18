import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import Avatar from '../../components/Avatar.jsx'
import { usePhotos } from '../../components/photos.js'
import { Block, TopRanking } from '../../components/home/Blocks.jsx'
import CakesBlock from '../../components/CakesBlock.jsx'
import { byDeadline, dueInfo, isOpen, timeAgo } from '../../components/home/helpers.js'

const EMPTY = { title: '', body: '' }

const Figure = ({ label, value, alert }) => (
  <div className={`figure ${alert ? 'alert-figure' : ''}`}>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
)

export default function Panel() {
  const stats = useFetch('/committee/stats')
  const posts = useFetch('/posts')
  const pending = useFetch('/committee/submissions')
  const challenges = useFetch('/committee/challenges')
  const logs = useFetch('/committee/point-logs')
  const youth = useFetch('/committee/users')
  const photos = usePhotos()
  const { busy, message, run } = useAction()
  const [post, setPost] = useState(EMPTY)

  const publish = async (e) => {
    e.preventDefault()
    const ok = await run(() => api('/committee/posts', { method: 'POST', body: post }), 'Publicado.')
    if (ok) { setPost(EMPTY); posts.reload() }
  }

  const remove = async (id) => {
    if (!window.confirm('¿Borrar esta publicación?')) return
    const ok = await run(() => api(`/committee/posts/${id}`, { method: 'DELETE' }))
    if (ok) posts.reload()
  }

  const s = stats.data
  const open = (challenges.data ?? []).filter(isOpen).sort(byDeadline)
  const noPermit = (youth.data ?? []).filter((u) => u.is_active && u.age !== null && u.age < 18 && !u.guardian_verified)

  return (
    <div className="home panel-home">
      <header className="panel-head">
        <div>
          <h1>Panel de control</h1>
          {s && <p className="muted">{s.cycle_name}</p>}
        </div>
        <nav className="quick" aria-label="Accesos rápidos">
          <Link className="quick-main" to="/comite/revision">
            Revisar envíos{s?.pending_submissions > 0 && <span className="quick-count">{s.pending_submissions}</span>}
          </Link>
          <Link to="/comite/puntos">Dar puntos</Link>
          <Link to="/comite/retos">Nuevo reto</Link>
          <Link to="/comite/usuarios">Jóvenes</Link>
        </nav>
      </header>

      <Status data={s} error={stats.error} />
      {noPermit.length > 0 && (
        <p className="notice">
          {noPermit.length === 1 ? '1 menor no tiene' : `${noPermit.length} menores no tienen`} la autorización del acudiente marcada.{' '}
          <Link to="/comite/usuarios">Revisar en Jóvenes</Link>
        </p>
      )}
      {s && (
        <div className="figures">
          <Figure label="Jóvenes" value={s.total_youth} />
          <Figure label="Retos activos" value={s.active_challenges} />
          <Figure label="Por revisar" value={s.pending_submissions} alert={s.pending_submissions > 0} />
          <Figure label="Va primero" value={s.leader ? `${s.leader.full_name} · ${s.leader.points}` : '—'} />
        </div>
      )}

      <Block name="pendientes" title="Esperan tu revisión" to="/comite/revision" link="Revisar todo" className="panel-pendientes">
        <Status data={pending.data} error={pending.error} />
        {pending.data?.length === 0 && <p className="block-empty">No hay envíos por revisar. Todo al día.</p>}
        {pending.data?.length > 0 && (
          <ul>
            {pending.data.slice(0, 5).map((p) => (
              <li key={p.id} className="pend-item">
                <Avatar name={p.user_full_name} src={photos[p.user_id]} />
                <span className="grow">
                  <strong>{p.user_full_name}</strong>
                  <small className="muted">{p.challenge_title}</small>
                </span>
                <span className="pend-side"><span className="pts-badge">+{p.challenge_points}</span><small>{timeAgo(p.created_at)}</small></span>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <TopRanking className="panel-top" />

      <Block name="retos" title="Retos abiertos" to="/comite/retos" link="Gestionar" className="panel-retos">
        <Status data={challenges.data} error={challenges.error} />
        {challenges.data && open.length === 0 && <p className="block-empty">No hay retos abiertos. Crea uno para que los jóvenes sumen puntos.</p>}
        {open.length > 0 && (
          <ul>
            {open.slice(0, 5).map((c) => {
              const due = dueInfo(c.due_date)
              return (
                <li key={c.id} className="reto-item compact">
                  <span className="grow">
                    <strong className="reto-title">{c.title}</strong>
                    <small className="reto-meta"><span className="tipo">{c.challenge_type}</span>{due && <span className={due.urgent ? 'urgent' : ''}>{due.text}</span>}</small>
                  </span>
                  <span className="pts-badge">+{c.points}</span>
                </li>
              )
            })}
          </ul>
        )}
      </Block>

      <Block name="movimientos" title="Últimos puntos" to="/comite/puntos" link="Dar puntos" className="panel-mov">
        <Status data={logs.data} error={logs.error} />
        {logs.data?.length === 0 && <p className="block-empty">Aún no se han movido puntos en este ciclo.</p>}
        {logs.data?.length > 0 && (
          <ul>
            {logs.data.slice(0, 6).map((l) => (
              <li key={l.id} className="mov-item">
                <span className="grow">
                  <strong>{l.user_full_name}</strong>
                  <small className="muted">{l.reason} · {timeAgo(l.created_at)}</small>
                </span>
                <strong className={`delta ${l.points_delta < 0 ? 'neg' : ''}`}>{l.points_delta > 0 ? '+' : ''}{l.points_delta}</strong>
              </li>
            ))}
          </ul>
        )}
      </Block>

      <CakesBlock className="panel-cumples" />

      <form className="card panel-publicar" onSubmit={publish}>
        <h3>Publicar en el muro</h3>
        <Field label="Título">
          <input value={post.title} required minLength={3} maxLength={120}
            onChange={(e) => setPost({ ...post, title: e.target.value })} />
        </Field>
        <Field label="Mensaje">
          <textarea rows="4" value={post.body} required maxLength={4000}
            onChange={(e) => setPost({ ...post, body: e.target.value })} />
        </Field>
        <Message value={message} />
        <button disabled={busy}>Publicar</button>
      </form>

      <Block name="publicaciones" title="Publicado en el muro" to="/muro" link="Ver muro" className="panel-posts">
        <Status data={posts.data} error={posts.error} />
        {posts.data?.length === 0 && <p className="block-empty">Aún no has publicado nada. Usa el formulario para escribir el primer anuncio.</p>}
        {posts.data?.length > 0 && (
          <ul>
            {posts.data.slice(0, 6).map((p) => (
              <li key={p.id} className="post-item">
                <span className="grow">{p.title}<small className="muted">{timeAgo(p.created_at)}</small></span>
                <button className="link danger" onClick={() => remove(p.id)}>Borrar</button>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  )
}
