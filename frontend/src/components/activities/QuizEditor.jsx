// Editor de preguntas del comité: seis tipos de pregunta.
import { Field } from '../ui.jsx'

export const TYPES = {
  single: 'Una respuesta correcta',
  multiple: 'Varias respuestas correctas',
  truefalse: 'Verdadero o falso',
  short: 'Respuesta corta',
  order: 'Ordenar',
  open: 'Respuesta abierta (la revisa el comité)',
}

let counter = 0
export const newQuestion = (type = 'single') => ({
  key: ++counter, type, text: '', weight: 1, options: ['', ''], correct: [], tf: true,
  accepted: '', items: '', explanation: '',
})

const lines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

// De la API al editor
export const fromApi = (q) => ({
  ...newQuestion(q.type), text: q.text, weight: q.weight, explanation: q.explanation ?? '',
  options: q.options?.length ? q.options : ['', ''], correct: q.correct ?? [], tf: q.tf ?? true,
  accepted: (q.accepted ?? []).join('\n'), items: (q.items ?? []).join('\n'),
})

// Del editor a la API (quita opciones vacías y reubica la respuesta correcta)
export function toApi(q) {
  const choice = q.type === 'single' || q.type === 'multiple'
  const keep = q.options.map((o, i) => [o.trim(), i]).filter(([o]) => o)
  return {
    type: q.type, text: q.text, weight: Number(q.weight) || 1, explanation: q.explanation || null,
    options: choice ? keep.map(([o]) => o) : [],
    correct: choice ? keep.map(([, i], n) => (q.correct.includes(i) ? n : -1)).filter((n) => n >= 0) : [],
    tf: q.type === 'truefalse' ? q.tf : null,
    accepted: q.type === 'short' ? lines(q.accepted) : [],
    items: q.type === 'order' ? lines(q.items) : [],
  }
}

function Choices({ q, update }) {
  const multiple = q.type === 'multiple'
  const setOption = (i, value) => update({ options: q.options.map((o, n) => (n === i ? value : o)) })
  const toggle = (i) => {
    if (!multiple) return update({ correct: [i] })
    update({ correct: q.correct.includes(i) ? q.correct.filter((c) => c !== i) : [...q.correct, i] })
  }
  const remove = (i) => update({
    options: q.options.filter((_, n) => n !== i),
    correct: q.correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c)),
  })
  return (
    <fieldset className="q-options">
      <legend>Opciones (marca {multiple ? 'las correctas' : 'la correcta'})</legend>
      {q.options.map((option, i) => (
        <div className="q-option-row" key={i}>
          <input type={multiple ? 'checkbox' : 'radio'} name={`ok-${q.key}`} className="q-mark"
            checked={q.correct.includes(i)} onChange={() => toggle(i)} aria-label={`Opción ${i + 1} es correcta`} />
          <input value={option} maxLength={200} placeholder={`Opción ${i + 1}`} aria-label={`Opción ${i + 1}`}
            onChange={(e) => setOption(i, e.target.value)} />
          {q.options.length > 2 && (
            <button type="button" className="link danger" onClick={() => remove(i)} aria-label="Quitar opción">Quitar</button>
          )}
        </div>
      ))}
      {q.options.length < 8 && (
        <button type="button" className="secondary" onClick={() => update({ options: [...q.options, ''] })}>
          Agregar opción
        </button>
      )}
    </fieldset>
  )
}

function QuestionCard({ q, number, count, update, move, remove, changeType }) {
  return (
    <article className="card q-card">
      <div className="row between">
        <h3>Pregunta {number}</h3>
        <div className="row">
          <button type="button" className="secondary" disabled={number === 1} onClick={() => move(-1)} aria-label="Subir">↑</button>
          <button type="button" className="secondary" disabled={number === count} onClick={() => move(1)} aria-label="Bajar">↓</button>
          <button type="button" className="link danger" onClick={remove}>Borrar</button>
        </div>
      </div>
      <Field label="Tipo de pregunta">
        <select value={q.type} onChange={(e) => changeType(e.target.value)}>
          {Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </Field>
      <Field label="Pregunta">
        <textarea rows="2" maxLength={500} value={q.text} onChange={(e) => update({ text: e.target.value })} required />
      </Field>

      {(q.type === 'single' || q.type === 'multiple') && <Choices q={q} update={update} />}
      {q.type === 'truefalse' && (
        <fieldset className="q-options">
          <legend>Respuesta correcta</legend>
          {[[true, 'Verdadero'], [false, 'Falso']].map(([value, label]) => (
            <label className="check" key={label}>
              <input type="radio" name={`tf-${q.key}`} checked={q.tf === value} onChange={() => update({ tf: value })} />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      {q.type === 'short' && (
        <Field label="Respuestas aceptadas (una por línea)">
          <textarea rows="3" value={q.accepted} placeholder={'Génesis\nGenesis'} onChange={(e) => update({ accepted: e.target.value })} />
          <small className="muted">No importan las mayúsculas, las tildes ni los signos.</small>
        </Field>
      )}
      {q.type === 'order' && (
        <Field label="Elementos en el orden correcto (uno por línea)">
          <textarea rows="4" value={q.items} placeholder={'Primero\nSegundo\nTercero'} onChange={(e) => update({ items: e.target.value })} />
          <small className="muted">A los jóvenes les aparecen mezclados (máximo 8).</small>
        </Field>
      )}
      {q.type === 'open' && <p className="note">El joven escribe libremente. Tú revisas esta respuesta en "Revisar" y decides los puntos.</p>}

      <div className="row">
        {q.type !== 'open' && (
          <Field label="Valor (1 a 10)">
            <input type="number" min="1" max="10" value={q.weight} onChange={(e) => update({ weight: e.target.value })} />
          </Field>
        )}
        <div className="grow">
          <Field label="Explicación al terminar (opcional)">
            <input value={q.explanation} maxLength={300} onChange={(e) => update({ explanation: e.target.value })} />
          </Field>
        </div>
      </div>
    </article>
  )
}

export default function QuizEditor({ questions, setQuestions }) {
  const patch = (key, changes) => setQuestions((qs) => qs.map((q) => (q.key === key ? { ...q, ...changes } : q)))
  const move = (index, step) => setQuestions((qs) => {
    const copy = [...qs]
    ;[copy[index], copy[index + step]] = [copy[index + step], copy[index]]
    return copy
  })
  const changeType = (key, type) => patch(key, { type, correct: [] })

  return (
    <>
      {questions.map((q, i) => (
        <QuestionCard key={q.key} q={q} number={i + 1} count={questions.length}
          update={(changes) => patch(q.key, changes)} move={(step) => move(i, step)}
          remove={() => window.confirm('¿Borrar esta pregunta?') && setQuestions((qs) => qs.filter((x) => x.key !== q.key))}
          changeType={(type) => changeType(q.key, type)} />
      ))}
      <button type="button" className="secondary" onClick={() => setQuestions((qs) => [...qs, newQuestion()])}>
        Agregar pregunta
      </button>
    </>
  )
}
