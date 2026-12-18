import { Link } from 'react-router-dom'

const summary = (r) => ({
  sopa: `Encontraste ${r.earned} de ${r.total} palabras.`,
  crucigrama: `Resolviste ${r.earned} de ${r.total} palabras.`,
  parejas: `Uniste bien ${r.earned} de ${r.total} parejas.`,
  completar: `Llenaste bien ${r.earned} de ${r.total} espacios.`,
  ahorcado: r.earned ? `La descubriste con ${r.wrong ?? 0} ${r.wrong === 1 ? 'fallo' : 'fallos'}.` : 'Esta vez no la descubriste.',
  palabra: r.earned ? `La adivinaste en ${r.used} ${r.used === 1 ? 'intento' : 'intentos'}.` : 'Esta vez no la adivinaste.',
}[r.kind] ?? `${r.earned} de ${r.total} en preguntas automáticas.`)

export default function Result({ result }) {
  const pending = result.status === 'pending'
  return (
    <>
      <section className={`card result ${pending ? 'wait' : 'ok'}`}>
        {pending ? (
          <>
            <h2>¡Enviado!</h2>
            <p>El comité revisará tus respuestas abiertas y te dará los puntos.</p>
          </>
        ) : (
          <>
            <p className="big">+{result.points}</p>
            <h2>puntos ganados</h2>
            {result.max_tries > 1 && (
              <p className="muted">
                Esta vez sacaste {result.score} de 100. Tu mejor resultado: {result.best} de 100.
              </p>
            )}
          </>
        )}
        <p className="muted">{summary(result)}</p>
        {result.tries_left > 0 && (
          <p className="note">Te {result.tries_left === 1 ? 'queda 1 intento' : `quedan ${result.tries_left} intentos`}. Solo se suma lo que mejores.</p>
        )}
        <div className="row">
          {result.tries_left > 0 && <a className="button" href={`/jugar?reto=${result.challenge_id}`}>Intentar de nuevo</a>}
          <Link className={result.tries_left > 0 ? 'button secondary' : 'button'} to="/retos">Volver a los retos</Link>
        </div>
      </section>
      <h3>Tus respuestas</h3>
      <ul className="list card review">
        {result.review.map((item, i) => (
          <li key={i} className={item.correct === true ? 'right' : item.correct === false ? 'wrong' : ''}>
            <span className="mark" aria-hidden="true">{item.correct === true ? '✓' : item.correct === false ? '✗' : '…'}</span>
            <span className="grow">
              {item.text}
              {item.your && <small>Tu respuesta: {item.your}</small>}
              {item.right && <small>Respuesta correcta: {item.right}</small>}
              {item.explanation && <small className="muted">{item.explanation}</small>}
              {item.correct === null && <small className="muted">Pendiente de revisión</small>}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
