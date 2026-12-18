// Completar la frase: con banco de palabras (toca una ficha) o escribiendo en cada espacio.
import { useState } from 'react'

export default function FillPlayer({ data, onSubmit, busy, preview }) {
  const [answers, setAnswers] = useState({})    // espacio -> texto
  const [chipOf, setChipOf] = useState({})      // espacio -> posición de la ficha usada
  const [active, setActive] = useState(null)
  const blanks = data.segments.filter((s) => s.blank !== undefined).map((s) => s.blank)
  const used = new Set(Object.values(chipOf))

  const useChip = (index) => {
    const target = active ?? blanks.find((b) => answers[b] === undefined)
    if (target === undefined || used.has(index)) return
    setAnswers({ ...answers, [target]: data.bank[index] })
    setChipOf({ ...chipOf, [target]: index })
    setActive(null)
  }
  const clear = (b) => {
    const { [b]: _a, ...a } = answers
    const { [b]: _c, ...c } = chipOf
    setAnswers(a); setChipOf(c); setActive(b)
  }
  const filled = blanks.filter((b) => (answers[b] ?? '').trim()).length

  const send = () => {
    if (filled < blanks.length && !window.confirm(`Te faltan ${blanks.length - filled} espacios. ¿Enviar así?`)) return
    onSubmit({ answers })
  }

  return (
    <section className="card">
      <p className="fill-text pre">
        {data.segments.map((s, i) => {
          if (s.t !== undefined) return <span key={i}>{s.t}</span>
          const b = s.blank
          return data.bank ? (
            <button key={i} type="button" className={`blank ${answers[b] ? 'filled' : ''} ${active === b ? 'active' : ''}`}
              aria-label={`Espacio ${b + 1}${answers[b] ? `: ${answers[b]}` : ''}`}
              onClick={() => (answers[b] ? clear(b) : setActive(active === b ? null : b))}>{answers[b] ?? ''}</button>
          ) : (
            <input key={i} className="blank typing" value={answers[b] ?? ''} maxLength={100} aria-label={`Espacio ${b + 1}`}
              onChange={(e) => setAnswers({ ...answers, [b]: e.target.value })} />
          )
        })}
      </p>
      {data.bank && (
        <>
          <h3>Palabras</h3>
          <div className="chips">
            {data.bank.map((word, i) => (
              <button key={i} type="button" className="chip" disabled={used.has(i)} onClick={() => useChip(i)}>{word}</button>
            ))}
          </div>
          <p className="muted">Toca una palabra para ponerla en el siguiente espacio, o toca un espacio y luego la palabra. Toca un espacio lleno para vaciarlo.</p>
        </>
      )}
      <p className="muted" role="status">{filled} de {blanks.length} espacios llenos.</p>
      {!preview && <button type="button" className="wide-button" disabled={busy} onClick={send}>Terminar y enviar</button>}
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se envía nada.</p>}
    </section>
  )
}
