// El joven responde una pregunta a la vez.
import { useState } from 'react'

const answered = (q, a) => {
  if (q.type === 'single') return Number.isInteger(a)
  if (q.type === 'multiple') return Array.isArray(a) && a.length > 0
  if (q.type === 'truefalse') return typeof a === 'boolean'
  if (q.type === 'order') return Array.isArray(a)
  return typeof a === 'string' && a.trim().length > 0
}

function Options({ q, value, set }) {
  const multiple = q.type === 'multiple'
  const choose = (i) => {
    if (!multiple) return set(i)
    const now = value ?? []
    set(now.includes(i) ? now.filter((x) => x !== i) : [...now, i])
  }
  return (
    <div className="quiz-options" role={multiple ? 'group' : 'radiogroup'} aria-label="Opciones">
      {q.options.map((option, i) => {
        const on = multiple ? value?.includes(i) : value === i
        return (
          <label key={i} className={`quiz-option ${on ? 'on' : ''}`}>
            <input type={multiple ? 'checkbox' : 'radio'} name={`q${q.id}`} checked={Boolean(on)} onChange={() => choose(i)} />
            <span>{option}</span>
          </label>
        )
      })}
    </div>
  )
}

function Order({ items, set }) {
  const move = (i, step) => {
    const copy = [...items]
    ;[copy[i], copy[i + step]] = [copy[i + step], copy[i]]
    set(copy)
  }
  return (
    <ol className="quiz-order">
      {items.map((item, i) => (
        <li key={`${i}-${item}`}>
          <span className="grow">{item}</span>
          <button type="button" className="secondary" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Subir ${item}`}>↑</button>
          <button type="button" className="secondary" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Bajar ${item}`}>↓</button>
        </li>
      ))}
    </ol>
  )
}

export default function QuizPlayer({ data, onSubmit, busy, preview }) {
  const [step, setStep] = useState(0)
  // "Ordenar" empieza con el orden mezclado que envía el servidor.
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(data.questions.filter((q) => q.type === 'order').map((q) => [q.id, q.items])))
  const q = data.questions[step]
  const last = step === data.questions.length - 1
  const value = answers[q.id]
  const set = (v) => setAnswers((a) => ({ ...a, [q.id]: v }))
  const percent = Math.round((step / data.questions.length) * 100)

  return (
    <section className="card quiz">
      <progress max="100" value={percent} aria-label="Avance" />
      <p className="muted">Pregunta {step + 1} de {data.questions.length}</p>
      <h2>{q.text}</h2>
      {q.type === 'multiple' && <p className="muted">Puede haber más de una respuesta correcta.</p>}

      {(q.type === 'single' || q.type === 'multiple') && <Options q={q} value={value} set={set} />}
      {q.type === 'truefalse' && (
        <div className="quiz-options" role="radiogroup" aria-label="Verdadero o falso">
          {[[true, 'Verdadero'], [false, 'Falso']].map(([v, label]) => (
            <label key={label} className={`quiz-option ${value === v ? 'on' : ''}`}>
              <input type="radio" name={`q${q.id}`} checked={value === v} onChange={() => set(v)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      )}
      {q.type === 'short' && (
        <input value={value ?? ''} maxLength={200} onChange={(e) => set(e.target.value)} aria-label="Tu respuesta"
          placeholder="Escribe tu respuesta" autoComplete="off" />
      )}
      {q.type === 'order' && <><p className="muted">Usa las flechas para poner todo en orden.</p><Order items={value} set={set} /></>}
      {q.type === 'open' && (
        <textarea rows="5" maxLength={2000} value={value ?? ''} onChange={(e) => set(e.target.value)}
          aria-label="Tu respuesta" placeholder="Escribe tu respuesta" />
      )}

      <div className="row">
        {step > 0 && <button type="button" className="secondary" onClick={() => setStep(step - 1)}>Atrás</button>}
        {!last && <button type="button" className="grow" disabled={!answered(q, value)} onClick={() => setStep(step + 1)}>Siguiente</button>}
        {last && !preview && (
          <button type="button" className="grow" disabled={busy || !answered(q, value)} onClick={() => onSubmit({ answers })}>
            Enviar respuestas
          </button>
        )}
      </div>
      {last && preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se envía nada.</p>}
    </section>
  )
}
