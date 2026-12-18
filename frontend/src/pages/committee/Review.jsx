import { useState } from 'react'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status, formatDate } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'

function SubmissionCard({ item, onDone }) {
  const { busy, message, run } = useAction()
  const [points, setPoints] = useState(item.challenge_points)
  const [note, setNote] = useState('')

  const review = async (decision) => {
    const body = decision === 'approve' ? { points: Number(points), note: note || null } : { note }
    const ok = await run(() => api(`/committee/submissions/${item.id}/${decision}`, { method: 'POST', body }))
    if (ok) onDone()
  }

  return (
    <article className="card">
      <h3>{item.user_full_name}</h3>
      <p className="muted">{item.challenge_title} · {formatDate(item.created_at)}</p>
      {item.response_text && <p className="note pre">{item.response_text}</p>}
      {item.evidence_url && (
        <p><a href={item.evidence_url} target="_blank" rel="noopener noreferrer">{item.evidence_url}</a></p>
      )}
      {!item.response_text && !item.evidence_url && <p className="note">Confirmó su participación.</p>}
      <Field label="Puntos a otorgar">
        <input type="number" min="1" max="10000" value={points} onChange={(e) => setPoints(e.target.value)} />
      </Field>
      <Field label="Nota (obligatoria para rechazar)">
        <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <Message value={message} />
      <div className="row">
        <button disabled={busy || !(Number(points) > 0)} onClick={() => review('approve')}>Aprobar</button>
        <button className="secondary" disabled={busy || note.trim().length < 3}
          onClick={() => review('reject')}>Rechazar</button>
      </div>
    </article>
  )
}

export default function Review() {
  const { data, error, reload } = useFetch('/committee/submissions')
  return (
    <>
      <h1>Envíos pendientes</h1>
      <Status data={data} error={error} />
      {data?.length === 0 && <p className="muted">No hay nada por revisar. 🎉</p>}
      {data?.map((item) => <SubmissionCard key={item.id} item={item} onDone={reload} />)}
    </>
  )
}
