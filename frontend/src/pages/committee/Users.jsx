import { useState } from 'react'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Field, Message, Status } from '../../components/ui.jsx'
import { useAction } from '../../components/useAction.js'
import Avatar from '../../components/Avatar.jsx'
import { removePhotoOf, usePhotos } from '../../components/photos.js'

export default function Users() {
  const [search, setSearch] = useState('')
  const [minPoints, setMinPoints] = useState('')
  const params = new URLSearchParams({ search })
  if (minPoints !== '') params.set('min_points', minPoints)
  const { data, error, reload } = useFetch(`/committee/users?${params}`)
  const { busy, message, run } = useAction()
  const [temp, setTemp] = useState(null)
  const [newCycle, setNewCycle] = useState('')
  const photos = usePhotos()

  const reset = async (u) => {
    if (!window.confirm(`¿Generar una contraseña temporal para ${u.full_name}?`)) return
    await run(async () => {
      const r = await api(`/committee/users/${u.id}/reset-password`, { method: 'POST' })
      setTemp({ id: u.id, password: r.temporary_password })
    })
  }

  const patch = async (u, path, body) => {
    if (await run(() => api(`/committee/users/${u.id}/${path}`, { method: 'PATCH', body }))) reload()
  }

  const closeCycle = async (e) => {
    e.preventDefault()
    if (!window.confirm('Todos empezarán en 0 puntos. El ranking actual queda guardado. ¿Continuar?')) return
    const body = { new_cycle_name: newCycle }
    const ok = await run(() => api('/committee/cycles/close', { method: 'POST', body }), 'Nuevo ciclo iniciado.')
    if (ok) { setNewCycle(''); reload() }
  }

  return (
    <>
      <h1>Jóvenes</h1>
      <div className="card">
        <Field label="Buscar por nombre o usuario">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </Field>
        <Field label="Puntos mínimos">
          <input type="number" value={minPoints} onChange={(e) => setMinPoints(e.target.value)} />
        </Field>
      </div>

      <Message value={message} />
      <Status data={data} error={error} />
      {data?.length === 0 && <p className="card muted">No hay jóvenes con ese filtro.</p>}
      {data?.map((u) => {
        const minor = u.age !== null && u.age < 18
        return (
          <article key={u.id} className="card">
            <div className="row between">
              <Avatar name={u.full_name} src={photos[u.id]} />
              <strong className="grow">{u.full_name}</strong>
              <strong>{u.annual_points} pts</strong>
            </div>
            <p className="muted">
              @{u.username}{u.age !== null && `, ${u.age} años`}{!u.is_active && ' (desactivado)'}
            </p>
            {minor && !u.guardian_verified && <span className="badge pendiente">Falta autorización firmada</span>}
            <details>
              <summary>Ver datos</summary>
              <dl className="data">
                <dt>Nacimiento</dt><dd>{u.birth_date ?? '—'}</dd>
                <dt>Celular</dt><dd>{u.phone ? <a href={`tel:${u.phone}`}>{u.phone}</a> : '—'}</dd>
                <dt>Correo</dt><dd>{u.email ?? '—'}</dd>
                <dt>Barrio</dt><dd>{u.neighborhood ?? '—'}</dd>
                {minor && (
                  <>
                    <dt>Acudiente</dt><dd>{u.guardian_name}</dd>
                    <dt>Su celular</dt><dd><a href={`tel:${u.guardian_phone}`}>{u.guardian_phone}</a></dd>
                  </>
                )}
              </dl>
              {minor && (
                <label className="check">
                  <input type="checkbox" checked={u.guardian_verified} disabled={busy}
                    onChange={(e) => patch(u, 'guardian', { guardian_verified: e.target.checked })} />
                  Recibimos la autorización firmada
                </label>
              )}
              <div className="row">
                <button className="secondary" disabled={busy} onClick={() => reset(u)}>Resetear clave</button>
                {photos[u.id] && (
                  <button className="secondary" disabled={busy} onClick={() => {
                    if (window.confirm(`¿Quitar la foto de ${u.full_name}?`)) run(() => removePhotoOf(u.id))
                  }}>Quitar foto</button>
                )}
                <button className="secondary" disabled={busy}
                  onClick={() => patch(u, 'active', { is_active: !u.is_active })}>
                  {u.is_active ? 'Desactivar' : 'Activar'}
                </button>
              </div>
              {temp?.id === u.id && (
                <p className="alert ok">
                  Contraseña temporal: <code>{temp.password}</code><br />
                  Entrégasela en privado; no se vuelve a mostrar.
                </p>
              )}
            </details>
          </article>
        )
      })}

      <form className="card" onSubmit={closeCycle}>
        <h2>Cerrar el ciclo anual</h2>
        <p className="muted">Guarda el ranking actual y abre uno nuevo en cero.</p>
        <Field label="Nombre del nuevo ciclo">
          <input value={newCycle} onChange={(e) => setNewCycle(e.target.value)} required
            minLength={3} maxLength={60} placeholder="Ranking 2027" />
        </Field>
        <button disabled={busy}>Cerrar y abrir nuevo ciclo</button>
      </form>
    </>
  )
}
