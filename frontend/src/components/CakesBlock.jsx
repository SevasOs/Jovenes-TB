// Bloque del Panel del comité: quién cumple años hoy y en los próximos días.
import { Link } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import { Block } from './home/Blocks.jsx'
import { nextBirthday, useBirthdays, whenText } from './birthdays.js'

export default function CakesBlock({ className }) {
  const { people, loading } = useBirthdays()
  const next = people.map((p) => ({ p, ...nextBirthday(p) })).filter((x) => x.days <= 30).sort((a, b) => a.days - b.days).slice(0, 6)
  return (
    <Block name="cumples" title="Cumpleaños" to="/comite/calendario" link="Abrir calendario" className={className}>
      {!loading && next.length === 0 && <p className="block-empty">Nadie cumple años en los próximos 30 días.</p>}
      {next.length > 0 && (
        <ul className="cakes-strip">
          {next.map(({ p, days, turns }) => (
            <li key={p.id} className={days === 0 ? 'now' : ''}>
              <Link to={`/comite/calendario?tarjeta=${p.id}`} title="Ver tarjeta">
                <Avatar name={p.name} src={p.photo} className={`g-${p.gender ?? 'sin'}`} />
                <strong>{p.name.split(' ')[0]}</strong>
                <small>{whenText(days)} · {turns} años</small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Block>
  )
}
