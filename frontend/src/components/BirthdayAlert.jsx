// Aviso para el comité: aparece arriba en todas sus pantallas el día en que alguien cumple años.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { dayKey, nextBirthday, startOfDay, useBirthdays } from './birthdays.js'

const key = () => `cumple_aviso_${dayKey(startOfDay())}`

export default function BirthdayAlert() {
  const { people } = useBirthdays()
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(key()) === '1' } catch { return false } })
  const today = people.filter((p) => nextBirthday(p).days === 0)
  if (hidden || today.length === 0) return null

  const names = today.slice(0, 2).map((p) => p.name.split(' ').slice(0, 2).join(' '))
  const text = today.length > 2 ? `${names.join(', ')} y ${today.length - 2} más` : names.join(' y ')
  const dismiss = () => { setHidden(true); try { localStorage.setItem(key(), '1') } catch { /* sin almacenamiento */ } }

  return (
    <div className="cake-alert" role="status">
      <Icon name="gift" />
      <p className="grow"><strong>Hoy {today.length > 1 ? 'cumplen años' : 'cumple años'}:</strong> {text}</p>
      <Link className="cake-alert-go" to={today.length === 1 ? `/comite/calendario?tarjeta=${today[0].id}` : '/comite/calendario'}>
        {today.length === 1 ? 'Ver tarjeta' : 'Ver cumpleaños'}
      </Link>
      <button type="button" className="cake-alert-x" onClick={dismiss} aria-label="Ocultar el aviso de hoy">×</button>
    </div>
  )
}
