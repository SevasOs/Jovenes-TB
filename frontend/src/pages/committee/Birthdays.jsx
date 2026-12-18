// Calendario de cumpleaños: se arma solo con las fechas de nacimiento del registro.
// Colores: theme/pages/comite-calendario.css  ·  Tarjeta: theme/cumple.js
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../../api/client.js'
import { Status } from '../../components/ui.jsx'
import Avatar from '../../components/Avatar.jsx'
import Icon from '../../components/Icon.jsx'
import BirthdayCardDialog from '../../components/BirthdayCardDialog.jsx'
import { celebrationDate, dayKey, nextBirthday, sameDay, startOfDay, useBirthdays, whenText } from '../../components/birthdays.js'

const WEEK = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const monthName = (y, m) => cap(new Date(y, m, 1).toLocaleDateString('es', { month: 'long', year: 'numeric' }).replace(' de ', ' '))
const long = (d) => cap(d.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }))
const GENDER_TEXT = { hombre: 'Hombre', mujer: 'Mujer' }

export default function Birthdays() {
  const { people, loading, error, genderMissingModule, reloadGenders } = useBirthdays()
  const today = startOfDay()
  const [params, setParams] = useSearchParams()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [selected, setSelected] = useState(today)
  const [cardId, setCardId] = useState(null)
  const [problem, setProblem] = useState('')

  // El aviso del panel abre directamente la tarjeta de esa persona.
  useEffect(() => {
    const id = Number(params.get('tarjeta'))
    if (id) { setCardId(id); setParams({}, { replace: true }) }
  }, [params, setParams])

  const first = new Date(cursor.year, cursor.month, 1)
  const offset = (first.getDay() + 6) % 7 // la semana empieza el lunes
  const days = new Date(cursor.year, cursor.month + 1, 0).getDate()
  const byDay = useMemo(() => {
    const map = {}
    for (const p of people) {
      const d = celebrationDate(p, cursor.year)
      if (d.getMonth() === cursor.month) (map[d.getDate()] ??= []).push(p)
    }
    return map
  }, [people, cursor])

  const move = (step) => setCursor(({ year, month }) => { const d = new Date(year, month + step, 1); return { year: d.getFullYear(), month: d.getMonth() } })
  const goToday = () => { setCursor({ year: today.getFullYear(), month: today.getMonth() }); setSelected(today) }

  const upcoming = useMemo(() => people.map((p) => ({ p, ...nextBirthday(p) })).sort((a, b) => a.days - b.days || a.p.name.localeCompare(b.p.name)), [people])
  const todayList = upcoming.filter((x) => x.days === 0)
  const soon = upcoming.filter((x) => x.days > 0).slice(0, 8)
  const selectedList = (selected.getFullYear() === cursor.year && selected.getMonth() === cursor.month ? byDay[selected.getDate()] : null) ?? []
  const monthList = Object.entries(byDay).flatMap(([day, list]) => list.map((p) => ({ p, day: Number(day) }))).sort((a, b) => a.day - b.day)

  const setGender = async (id, gender) => {
    setProblem('')
    try { await api(`/extra/${id}`, { method: 'PUT', body: { gender } }); reloadGenders() } catch (e) { setProblem(e.message) }
  }

  const cardPerson = people.find((p) => p.id === cardId)
  const turnsOf = (p) => nextBirthday(p).turns
  const missing = people.filter((p) => !p.gender).length

  const row = (p, note) => (
    <li key={p.id} className="cake-row">
      <Avatar name={p.name} src={p.photo} className={`g-${p.gender ?? 'sin'}`} />
      <span className="grow">
        <strong>{p.name}</strong>
        <small className="muted">{note}</small>
      </span>
      {!p.gender && (
        <select aria-label={`Género de ${p.name}`} value="" onChange={(e) => e.target.value && setGender(p.id, e.target.value)}>
          <option value="">¿Hombre o mujer?</option>
          <option value="hombre">Hombre</option>
          <option value="mujer">Mujer</option>
        </select>
      )}
      <button type="button" className="secondary" onClick={() => setCardId(p.id)}>Ver tarjeta</button>
    </li>
  )

  return (
    <div className="cake-page">
      <header className="cake-head">
        <h1>Cumpleaños</h1>
        <p className="muted">Se marcan solos con la fecha de nacimiento del registro.</p>
      </header>
      <Status data={people.length ? people : loading ? null : []} error={error} />
      {genderMissingModule && <p className="notice">Falta activar el módulo de género (<code>genero.py</code>); sin él, todas las tarjetas salen en color neutro.</p>}
      {problem && <p className="alert error" role="alert">{problem}</p>}

      {todayList.length > 0 && (
        <section className="cake-today" aria-label="Cumpleaños de hoy">
          <h2><Icon name="gift" /> Hoy cumple{todayList.length > 1 ? 'n' : ''}</h2>
          <ul>{todayList.map(({ p, turns }) => row(p, `${turns} años`))}</ul>
        </section>
      )}

      <div className="cake-layout">
        <section className="cake-calendar" aria-label="Calendario">
          <div className="cake-nav">
            <button type="button" className="secondary" onClick={() => move(-1)} aria-label="Mes anterior">‹</button>
            <h2 aria-live="polite">{monthName(cursor.year, cursor.month)}</h2>
            <button type="button" className="secondary" onClick={() => move(1)} aria-label="Mes siguiente">›</button>
            <button type="button" className="secondary cake-today-btn" onClick={goToday}>Hoy</button>
          </div>
          <div className="cake-grid" role="grid">
            {WEEK.map((d) => <span key={d} className="cake-dow" role="columnheader">{d}</span>)}
            {Array.from({ length: offset }, (_, i) => <span key={`b${i}`} className="cake-cell blank" />)}
            {Array.from({ length: days }, (_, i) => {
              const n = i + 1
              const date = new Date(cursor.year, cursor.month, n)
              const list = byDay[n] ?? []
              const cls = ['cake-cell', list.length ? 'has' : '', sameDay(date, today) ? 'today' : '', sameDay(date, selected) ? 'sel' : ''].join(' ')
              return (
                <button key={n} type="button" className={cls} role="gridcell" onClick={() => setSelected(date)}
                  aria-label={`${long(date)}${list.length ? `: cumple ${list.map((p) => p.name).join(', ')}` : ''}`} aria-pressed={sameDay(date, selected)}>
                  <span className="cake-num">{n}</span>
                  {list.length > 0 && (
                    <span className="cake-faces">
                      {list.slice(0, 3).map((p) => <Avatar key={p.id} name={p.name} src={p.photo} className={`g-${p.gender ?? 'sin'}`} />)}
                      {list.length > 3 && <span className="cake-more">+{list.length - 3}</span>}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="cake-legend muted">
            <span className="dot g-hombre" /> Hombre <span className="dot g-mujer" /> Mujer <span className="dot g-sin" /> Sin definir
            {missing > 0 && ` · ${missing} sin género`}
          </p>
        </section>

        <aside className="cake-side-lists">
          <section className="card">
            <h3>{long(selected)}</h3>
            {selectedList.length === 0
              ? <p className="muted">Nadie cumple años este día.</p>
              : <ul className="cake-list">{selectedList.map((p) => row(p, `Cumple ${cursor.year - p.year} años${p.gender ? ` · ${GENDER_TEXT[p.gender]}` : ''}`))}</ul>}
          </section>
          <section className="card">
            <h3>Próximos cumpleaños</h3>
            {people.length > 0 && soon.length === 0 && <p className="muted">No hay más cumpleaños próximos.</p>}
            <ul className="cake-list">
              {soon.map(({ p, days: left, turns, date }) => row(p, `${whenText(left)} · ${date.toLocaleDateString('es', { day: 'numeric', month: 'long' })} · ${turns} años`))}
            </ul>
          </section>
          <section className="card">
            <h3>En {monthName(cursor.year, cursor.month)}</h3>
            {monthList.length === 0 ? <p className="muted">Sin cumpleaños este mes.</p> : (
              <ul className="cake-list compact">
                {monthList.map(({ p, day }) => (
                  <li key={p.id} className="cake-row">
                    <span className="cake-day">{day}</span>
                    <span className="grow">{p.name}</span>
                    <button type="button" className="link" onClick={() => setCardId(p.id)}>Tarjeta</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      {cardPerson && <BirthdayCardDialog person={cardPerson} turns={turnsOf(cardPerson)} onGender={setGender} onClose={() => setCardId(null)} />}
    </div>
  )
}
