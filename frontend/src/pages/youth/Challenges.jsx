import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status, formatDate } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import Icon from '../../components/Icon.jsx'
import { CHALLENGE_ICONS } from '../../theme/config.js'
import { limitText } from '../../components/activities/kinds.js'

const LABELS = {
  disponible: 'Disponible', pendiente: 'Enviado / pendiente', completado: 'Completado',
  rechazado: 'Rechazado: puedes reenviar', vencido: 'Cerrado',
}

const ACTIVITY = {
  cuestionario: 'Empezar cuestionario', sopa: 'Jugar sopa de letras', crucigrama: 'Resolver crucigrama',
  palabra: 'Adivinar la palabra', ahorcado: 'Jugar al ahorcado', parejas: 'Emparejar', completar: 'Completar la frase',
}

function ChallengeCard({ challenge, info, onSent }) {
  const activity = info?.kind
  const { busy, message, run } = useAction()
  const [value, setValue] = useState(challenge.my_submission?.response_text ?? '')
  const [confirmed, setConfirmed] = useState(false)
  const { evidence_type: type, my_status: status, my_submission: sent } = challenge

  const submit = async (e) => {
    e.preventDefault()
    const body = {
      text: { response_text: value },
      link: { evidence_url: value },
      confirmation: { confirmed },
    }[type]
    const ok = await run(() => api(`/challenges/${challenge.id}/submit`, { method: 'POST', body }))
    if (ok) onSent()
  }

  return (
    <article className={`card challenge ${challenge.challenge_type}`}>
      <div className="row between">
        <span className="kind"><Icon name={CHALLENGE_ICONS[challenge.challenge_type]} />{challenge.challenge_type}</span>
        <strong className="coin">+{challenge.points}</strong>
      </div>
      <h3>{challenge.title}</h3>
      <p className="pre">{challenge.description}</p>
      <div className="row">
        <span className={`badge ${status}`}>{LABELS[status]}</span>
        {info && limitText(info) && <span className="badge actividad">{limitText(info)}</span>}
        {info?.max_tries > 1 && info.used > 0 && <span className="muted">Usaste {info.used} de {info.max_tries}</span>}
        {challenge.due_date && <span className="muted">Hasta {formatDate(challenge.due_date)}</span>}
      </div>
      {sent?.review_note && <p className="note">Comité: {sent.review_note}</p>}

      {(status === 'disponible' || status === 'rechazado') && activity && (
        <Link className="button" to={`/jugar?reto=${challenge.id}`}>{ACTIVITY[activity]}</Link>
      )}
      {status === 'completado' && activity && info.left > 0 && (
        <Link className="button secondary" to={`/jugar?reto=${challenge.id}`}>Intentar de nuevo</Link>
      )}
      {(status === 'disponible' || status === 'rechazado') && !activity && (
        <form onSubmit={submit}>
          {type === 'text' && (
            <Field label="Tu respuesta">
              <textarea rows="4" value={value} onChange={(e) => setValue(e.target.value)}
                required maxLength={4000} />
            </Field>
          )}
          {type === 'link' && (
            <Field label="Enlace de tu evidencia">
              <input type="url" placeholder="https://…" value={value}
                onChange={(e) => setValue(e.target.value)} required />
            </Field>
          )}
          {type === 'confirmation' && (
            <label className="check">
              <input type="checkbox" checked={confirmed} required
                onChange={(e) => setConfirmed(e.target.checked)} />
              Confirmo que participé
            </label>
          )}
          <Message value={message} />
          <button disabled={busy}>Enviar</button>
        </form>
      )}
    </article>
  )
}

export default function Challenges() {
  const { data, error, reload } = useFetch('/challenges')
  const [filter, setFilter] = useState('')
  const activities = useFetch('/activities') // si falta el módulo, todo sigue como reto normal
  const infos = Object.fromEntries((activities.data ?? []).map((a) => [a.challenge_id, a]))
  const shown = data?.filter((c) => !filter || c.my_status === filter)

  return (
    <>
      <h1>Retos y actividades</h1>
      <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar por estado">
        <option value="">Todos</option>
        {Object.entries(LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <Status data={data} error={error} />
      {shown?.length === 0 && <p className="muted">No hay retos para mostrar.</p>}
      {shown?.map((c) => <ChallengeCard key={c.id} challenge={c} info={infos[c.id]} onSent={reload} />)}
    </>
  )
}
