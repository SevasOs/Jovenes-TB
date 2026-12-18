import { useMemo, useState } from 'react'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status, formatDate } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import Icon from '../../components/Icon.jsx'

// Sin tildes ni mayúsculas, para que "jose" encuentre a "José".
const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function Points() {
  const users = useFetch('/committee/users')
  const logs = useFetch('/committee/point-logs')
  const { busy, message, run } = useAction()
  const [selected, setSelected] = useState([])
  const [delta, setDelta] = useState('')
  const [reason, setReason] = useState('')
  const [query, setQuery] = useState('')

  const active = users.data?.filter((u) => u.is_active) ?? []
  // Busca por nombre completo o usuario; cada palabra escrita debe aparecer.
  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean)
    if (!words.length) return active
    return active.filter((u) => { const hay = plain(`${u.full_name} ${u.username}`); return words.every((w) => hay.includes(w)) })
  }, [active, query])
  const allShown = shown.length > 0 && shown.every((u) => selected.includes(u.id))
  const toggleShown = () => setSelected((list) => (allShown
    ? list.filter((id) => !shown.some((u) => u.id === id))
    : [...new Set([...list, ...shown.map((u) => u.id)])]))
  const toggle = (id) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const submit = async (e) => {
    e.preventDefault()
    const body = { user_ids: selected, points_delta: Number(delta), reason }
    const ok = await run(() => api('/committee/points', { method: 'POST', body }), 'Puntos registrados.')
    if (ok) {
      setSelected([]); setDelta(''); setReason('')
      users.reload(); logs.reload()
    }
  }

  return (
    <>
      <h1>Asignar o ajustar puntos</h1>
      <form className="card" onSubmit={submit}>
        <Status data={users.data} error={users.error} />
        <div className="user-search">
          <Icon name="search" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar joven"
            placeholder="Buscar por nombre o usuario" autoComplete="off" />
          {query && <button type="button" className="user-search-clear" aria-label="Borrar búsqueda" onClick={() => setQuery('')}>×</button>}
        </div>
        <div className="row between">
          <strong>{selected.length} seleccionado(s)</strong>
          <button type="button" className="link" disabled={shown.length === 0} onClick={toggleShown}>
            {query ? (allShown ? 'Quitar los resultados' : `Seleccionar los ${shown.length} resultados`) : (allShown ? 'Quitar a todos' : 'Seleccionar a todos')}
          </button>
        </div>
        <div className="picker" role="group" aria-label="Jóvenes">
          {shown.map((u) => (
            <label key={u.id} className="check">
              <input type="checkbox" checked={selected.includes(u.id)} onChange={() => toggle(u.id)} />
              <span className="grow">{u.full_name}<small className="muted">@{u.username}</small></span>
              <span className="muted">{u.annual_points} pts</span>
            </label>
          ))}
          {users.data && shown.length === 0 && <p className="muted picker-empty">Nadie coincide con «{query}».</p>}
        </div>
        <Field label="Puntos (usa un número negativo para restar)">
          <input type="number" value={delta} min="-10000" max="10000" required
            onChange={(e) => setDelta(e.target.value)} />
        </Field>
        <Field label="Motivo">
          <input value={reason} required minLength={3} maxLength={300}
            onChange={(e) => setReason(e.target.value)} />
        </Field>
        <Message value={message} />
        <button disabled={busy || selected.length === 0}>Aplicar</button>
      </form>

      <div className="card">
        <h3>Historial</h3>
        <Status data={logs.data} error={logs.error} />
        <ul className="list">
          {logs.data?.map((log) => (
            <li key={log.id}>
              <span className="grow">
                {log.user_full_name}: {log.reason}
                <small className="muted">{log.author_name} · {formatDate(log.created_at)}</small>
              </span>
              <strong>{log.points_delta > 0 ? '+' : ''}{log.points_delta}</strong>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
