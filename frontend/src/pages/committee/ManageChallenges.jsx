import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status, formatDate } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import TypePicker from '../../components/activities/TypePicker.jsx'
import { KIND_LABEL, limitText } from '../../components/activities/kinds.js'

const TYPES = ['semanal', 'mensual', 'evento', 'lectura', 'servicio', 'asistencia', 'otro']
const EVIDENCE = { text: 'Respuesta escrita', link: 'Enlace', confirmation: 'Confirmación' }
const EMPTY = {
  title: '', description: '', points: 10, challenge_type: 'semanal',
  evidence_type: 'text', is_active: true, due_date: '', kind: 'normal',
}

// <input type="datetime-local"> usa hora local; la API usa UTC.
function toLocalInput(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
const toApi = ({ kind, ...c }) => ({
  ...c,
  // Un cuestionario o una sopa no pide evidencia: se califica con su contenido.
  evidence_type: kind === 'normal' ? c.evidence_type : 'confirmation',
  points: Number(c.points),
  due_date: c.due_date ? new Date(c.due_date).toISOString() : null,
})

export default function ManageChallenges() {
  const { data, error, reload } = useFetch('/committee/challenges')
  const activities = useFetch('/activities') // si falta el módulo, solo hay retos normales
  const infos = Object.fromEntries((activities.data ?? []).map((a) => [a.challenge_id, a]))
  const kinds = Object.fromEntries((activities.data ?? []).map((a) => [a.challenge_id, a.kind]))
  const navigate = useNavigate()
  const { busy, message, run } = useAction()
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const hasContent = editingId && kinds[editingId]
  const normal = form.kind === 'normal' && !hasContent

  const reset = () => { setForm(EMPTY); setEditingId(null) }

  const save = async (e) => {
    e.preventDefault()
    const path = editingId ? `/committee/challenges/${editingId}` : '/committee/challenges'
    let created = null
    const ok = await run(
      async () => { created = await api(path, { method: editingId ? 'PUT' : 'POST', body: toApi(form) }) },
      editingId ? 'Reto actualizado.' : 'Reto creado.',
    )
    if (!ok) return
    const kind = form.kind
    reset(); reload()
    // Un cuestionario o una sopa nuevos continúan en el editor de contenido.
    if (!editingId && kind !== 'normal') navigate(`/comite/contenido?reto=${created.id}&tipo=${kind}`)
  }

  const edit = (c) => {
    setEditingId(c.id)
    setForm({ ...c, due_date: toLocalInput(c.due_date), kind: 'normal' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggle = async (c) => {
    const body = { ...c, is_active: !c.is_active }
    if (await run(() => api(`/committee/challenges/${c.id}`, { method: 'PUT', body }))) reload()
  }

  const remove = async (c) => {
    if (!window.confirm(`¿Eliminar "${c.title}"?`)) return
    if (await run(() => api(`/committee/challenges/${c.id}`, { method: 'DELETE' }), 'Reto eliminado.')) {
      if (editingId === c.id) reset()
      reload(); activities.reload()
    }
  }

  return (
    <>
      <h1>Retos</h1>
      <form className="card" onSubmit={save}>
        <h3>{editingId ? 'Editar reto' : 'Nuevo reto'}</h3>
        {!editingId && (
          <>
            <TypePicker value={form.kind} onChange={(kind) => setForm({ ...form, kind })} />
            {form.kind !== 'normal' && <p className="muted">Primero pones título, puntos y fecha. Después armas el contenido.</p>}
          </>
        )}
        <Field label="Título">
          <input name="title" value={form.title} onChange={change} required minLength={3} maxLength={120} />
        </Field>
        <Field label="Descripción">
          <textarea name="description" rows="3" value={form.description} onChange={change} required />
        </Field>
        <Field label={normal ? 'Puntos' : 'Puntos máximos'}>
          <input type="number" name="points" min="1" max="10000" value={form.points} onChange={change} required />
        </Field>
        <Field label="Tipo">
          <select name="challenge_type" value={form.challenge_type} onChange={change}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        {normal && (
          <Field label="Evidencia que debe enviar">
            <select name="evidence_type" value={form.evidence_type} onChange={change}>
              {Object.entries(EVIDENCE).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </Field>
        )}
        <Field label="Fecha límite (opcional)">
          <input type="datetime-local" name="due_date" value={form.due_date} onChange={change} />
        </Field>
        <Message value={message} />
        <div className="row">
          <button disabled={busy}>{editingId ? 'Guardar cambios' : form.kind === 'normal' ? 'Crear reto' : 'Crear y continuar'}</button>
          {editingId && <button type="button" className="secondary" onClick={reset}>Cancelar</button>}
        </div>
      </form>

      <Status data={data} error={error} />
      {data?.map((c) => (
        <article key={c.id} className="card">
          <div className="row between">
            <span className="row">
              <span className={`badge ${c.is_active ? 'completado' : 'vencido'}`}>{c.is_active ? 'Activo' : 'Inactivo'}</span>
              {kinds[c.id] && <span className="badge actividad">{KIND_LABEL[kinds[c.id]]}</span>}
            </span>
            <strong>{c.points} pts</strong>
          </div>
          <h3>{c.title}</h3>
          <p className="muted">
            {c.challenge_type}{!kinds[c.id] && ` · ${EVIDENCE[c.evidence_type]}`}
            {limitText(infos[c.id]) && ` · ${limitText(infos[c.id])}`}
            {c.due_date && ` · hasta ${formatDate(c.due_date)}`}
          </p>
          <div className="row">
            {kinds[c.id] ? (
              <>
                <Link className="button secondary" to={`/comite/contenido?reto=${c.id}`}>Editar contenido</Link>
                <Link className="button secondary" to={`/jugar?reto=${c.id}`}>Vista previa</Link>
              </>
            ) : activities.data && (
              <Link className="button secondary" to={`/comite/contenido?reto=${c.id}`}>Convertir en juego o cuestionario</Link>
            )}
            <button className="secondary" onClick={() => edit(c)}>Editar</button>
            <button className="secondary" disabled={busy} onClick={() => toggle(c)}>
              {c.is_active ? 'Desactivar' : 'Activar'}
            </button>
            <button className="button danger" disabled={busy} onClick={() => remove(c)}>Eliminar</button>
          </div>
        </article>
      ))}
    </>
  )
}
