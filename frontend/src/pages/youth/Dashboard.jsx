import { Link } from 'react-router-dom'
import { useFetch } from '../../api/useFetch.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { Status, formatDate } from '../../components/ui.jsx'
import { Block, News, OpenChallenges, TopRanking } from '../../components/home/Blocks.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, error } = useFetch('/me/dashboard')
  const history = useFetch('/me/points')
  if (!data) return <Status data={data} error={error} />

  const progress = data.active_challenges
    ? Math.min(100, Math.round((data.completed / data.active_challenges) * 100))
    : 0

  return (
    <div className="home inicio-home">
      <section className="scoreboard home-hero">
        <div className="hero-left">
          <h1>Hola, {user.full_name.split(' ')[0]}</h1>
          <p className="score"><strong>{data.points}</strong> puntos en {data.cycle_name}</p>
        </div>
        <div className="hero-right">
          <dl>
            <div><dt>Posición</dt><dd>{data.position ? `${data.position} de ${data.total_youth}` : '—'}</dd></div>
            <div><dt>En revisión</dt><dd>{data.pending}</dd></div>
            <div><dt>Completados</dt><dd>{data.completed}</dd></div>
          </dl>
          <progress max="100" value={progress} aria-label="Progreso de retos" />
          <p>{data.completed} de {data.active_challenges} retos completados</p>
          <Link className="button sun" to="/retos">Ver retos</Link>
        </div>
      </section>

      <OpenChallenges className="home-retos" />
      <News className="home-anuncios" />
      <TopRanking myId={user.id} className="home-top" />

      <Block name="historial" title="Tus últimos puntos" className="home-historial">
        <Status data={history.data} error={history.error} />
        {history.data?.length === 0 && <p className="block-empty">Completa tu primer reto y aquí verás tus puntos.</p>}
        {history.data?.length > 0 && (
          <ul>
            {history.data.map((log) => (
              <li key={log.id} className="hist-item">
                <span className="grow">{log.reason}<small className="muted">{formatDate(log.created_at)}</small></span>
                <strong className={`delta ${log.points_delta < 0 ? 'neg' : ''}`}>
                  {log.points_delta > 0 ? '+' : ''}{log.points_delta}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  )
}
