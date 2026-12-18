// Visualizar rankings: todos los ciclos (el actual y los cerrados), con su podio, su lista completa y descarga en CSV.
// Colores: theme/pages/comite-rankings.css
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client.js'
import { useFetch } from '../../api/useFetch.js'
import { Status } from '../../components/ui.jsx'
import Avatar from '../../components/Avatar.jsx'
import Icon from '../../components/Icon.jsx'
import { usePhotos } from '../../components/photos.js'

const plain = (s) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const date = (iso) => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
const period = (c) => `${date(c.started_at)} – ${c.closed_at ? date(c.closed_at) : 'hoy'}`

// Trae el ranking de cada ciclo para mostrar el campeón y las cifras en cada tarjeta.
function useRankings() {
  const cycles = useFetch('/cycles')
  const [rankings, setRankings] = useState(null)
  useEffect(() => {
    if (!cycles.data) return undefined
    let cancelled = false
    Promise.all(cycles.data.map((c) => api(`/ranking?cycle_id=${c.id}`).then((r) => [c.id, r]).catch(() => [c.id, null])))
      .then((entries) => !cancelled && setRankings(Object.fromEntries(entries)))
    return () => { cancelled = true }
  }, [cycles.data])
  return { cycles, rankings }
}

const stats = (rows) => ({ people: rows.length, total: rows.reduce((sum, r) => sum + r.points, 0) })

// Archivo para Excel / Google Sheets (separador ";" y tildes bien).
function downloadCsv(cycle, rows) {
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = [['Posición', 'Nombre', 'Usuario', 'Grupo', 'Puntos'], ...rows.map((r) => [r.position, r.full_name, r.username, r.group_name ?? '', r.points])]
  const blob = new Blob([`\uFEFF${lines.map((l) => l.map(cell).join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `Ranking-${plain(cycle.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || cycle.id}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 4000)
}

export default function Rankings() {
  const { cycles, rankings } = useRankings()
  const photos = usePhotos()
  const [chosen, setChosen] = useState(null)
  const [query, setQuery] = useState('')

  const list = cycles.data ?? []
  const closed = list.filter((c) => !c.is_active)
  // Al abrir se ve el último ciclo cerrado; si no hay ninguno, el actual.
  const selectedId = chosen ?? closed[0]?.id ?? list[0]?.id
  const cycle = list.find((c) => c.id === selectedId)
  const data = rankings?.[selectedId]
  const rows = data?.rows ?? []

  const shown = useMemo(() => {
    const words = plain(query).split(/\s+/).filter(Boolean)
    return words.length ? rows.filter((r) => words.every((w) => plain(`${r.full_name} ${r.username}`).includes(w))) : rows
  }, [rows, query])

  const hasPodium = !query && rows.length >= 3 && rows[2].points > 0
  const podium = hasPodium ? [rows[1], rows[0], rows[2]] : []
  const rest = hasPodium ? rows.slice(3) : shown
  const { people, total } = stats(rows)

  return (
    <div className="rk-page">
      <header>
        <h1>Rankings</h1>
        <p className="muted">Todos los ciclos guardados. Para cerrar el ciclo actual, usa <Link to="/comite/usuarios">Jóvenes → Cerrar ciclo</Link>.</p>
      </header>
      <Status data={cycles.data} error={cycles.error} />
      {cycles.data && closed.length === 0 && (
        <p className="notice">Todavía no has cerrado ningún ciclo. Cuando lo hagas, su ranking final quedará guardado aquí.</p>
      )}

      <div className="rk-layout">
        <ul className="rk-cycles" aria-label="Ciclos">
          {list.map((c) => {
            const r = rankings?.[c.id]?.rows
            const champ = r?.[0]?.points > 0 ? r[0] : null
            return (
              <li key={c.id}>
                <button type="button" className={`rk-cycle ${c.id === selectedId ? 'on' : ''}`} aria-pressed={c.id === selectedId} onClick={() => { setChosen(c.id); setQuery('') }}>
                  <span className="rk-cycle-head">
                    <strong>{c.name}</strong>
                    <span className={`rk-badge ${c.is_active ? 'live' : ''}`}>{c.is_active ? 'En curso' : 'Cerrado'}</span>
                  </span>
                  <small className="rk-dates">{period(c)}</small>
                  {champ ? (
                    <span className="rk-champ"><Icon name="podium" /><Avatar name={champ.full_name} src={photos[champ.user_id]} /><span><b>{champ.full_name}</b><small>{champ.points} pts</small></span></span>
                  ) : <small className="rk-dates">{r ? 'Sin puntos registrados' : 'Cargando…'}</small>}
                </button>
              </li>
            )
          })}
        </ul>

        <section className="rk-detail" aria-live="polite">
          {cycle && data && (
            <>
              <div className="rk-head">
                <div>
                  <h2>{cycle.name}</h2>
                  <p className="muted">{period(cycle)}{cycle.is_active ? ' · todavía en curso' : ''}</p>
                </div>
                <button type="button" className="secondary" disabled={rows.length === 0} onClick={() => downloadCsv(cycle, rows)}>Descargar CSV</button>
              </div>
              <div className="rk-figures">
                <div><span>Participantes</span><strong>{people}</strong></div>
                <div><span>Puntos en total</span><strong>{total}</strong></div>
                <div><span>Promedio</span><strong>{people ? Math.round(total / people) : 0}</strong></div>
              </div>

              {rows.length === 0 && <p className="card muted">Este ciclo no tiene participantes con puntos.</p>}
              {rows.length > 0 && (
                <div className="rk-search">
                  <Icon name="search" />
                  <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar en este ranking" placeholder="Buscar en este ranking" autoComplete="off" />
                </div>
              )}

              {hasPodium && (
                <div className="podium">
                  {podium.map((row, i) => (
                    <div key={row.user_id} className={`place p${[2, 1, 3][i]}`}>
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
                    <li key={row.user_id}>
                      <span className="position">{row.position}</span>
                      <Avatar name={row.full_name} src={photos[row.user_id]} />
                      <span className="grow">{row.full_name}<small className="muted">@{row.username}{row.group_name ? ` · ${row.group_name}` : ''}</small></span>
                      <strong>{row.points} pts</strong>
                    </li>
                  ))}
                </ol>
              )}
              {query && shown.length === 0 && <p className="muted">Nadie coincide con «{query}».</p>}
              {!cycle.is_active && <p className="muted rk-note">Se calcula con el historial de puntos de ese ciclo, con los nombres actuales.</p>}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
