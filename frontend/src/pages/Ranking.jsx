import { useState } from 'react'
import { useFetch } from '../api/useFetch.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Status } from '../components/ui.jsx'
import Avatar from '../components/Avatar.jsx'
import { usePhotos } from '../components/photos.js'

export default function Ranking() {
  const { user } = useAuth()
  const [cycleId, setCycleId] = useState('')
  const photos = usePhotos()
  const cycles = useFetch('/cycles')
  const { data, error } = useFetch(cycleId ? `/ranking?cycle_id=${cycleId}` : '/ranking')

  // El podio solo aparece cuando los tres primeros ya tienen puntos.
  const hasPodium = data?.rows.length >= 3 && data.rows[2].points > 0
  const podium = hasPodium ? [data.rows[1], data.rows[0], data.rows[2]] : []
  const rest = data ? data.rows.slice(hasPodium ? 3 : 0) : []

  return (
    <>
      <h1>Ranking anual</h1>
      {cycles.data?.length > 1 && (
        <select value={cycleId} onChange={(e) => setCycleId(e.target.value)} aria-label="Ciclo">
          <option value="">Ciclo actual</option>
          {cycles.data.filter((c) => !c.is_active).map((c) => (
            <option key={c.id} value={c.id}>{c.name} (cerrado)</option>
          ))}
        </select>
      )}
      <Status data={data} error={error} />
      {data && <h2>{data.cycle.name}</h2>}
      {data?.rows.length === 0 && <p className="card muted">Todavía no hay participantes.</p>}

      {hasPodium && (
        <div className="podium">
          {podium.map((row, i) => (
            <div key={row.user_id} className={`place p${[2, 1, 3][i]} ${row.user_id === user.id ? 'me' : ''}`}>
              <Avatar name={row.full_name} src={photos[row.user_id]} />
              <span className="name">{row.full_name}</span>
              <span className="block"><b>{row.position}</b>{row.points} pts</span>
            </div>
          ))}
        </div>
      )}

      {rest.length > 0 && (
        <ol className="list card">
          {rest.map((row) => (
            <li key={row.user_id} className={row.user_id === user.id ? 'me' : ''}>
              <span className="position">{row.position}</span>
              <Avatar name={row.full_name} src={photos[row.user_id]} />
              <span className="grow">{row.full_name}<small className="muted">@{row.username}</small></span>
              <strong>{row.points} pts</strong>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
