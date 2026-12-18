// Editor del ahorcado: palabra o frase, pistas y fallos permitidos. A la derecha se ve cómo se dibuja.
import { useState } from 'react'
import { Field } from '../ui.jsx'
import HangmanFigure from './HangmanFigure.jsx'

export default function HangmanEditor({ secret, setSecret, hints, setHints, attempts, setAttempts }) {
  const [shown, setShown] = useState(0)
  const letters = [...secret].filter((c) => /\p{L}/u.test(c)).length
  const max = Math.min(10, Math.max(4, attempts))
  const setHint = (i, value) => setHints(hints.map((h, k) => (k === i ? value : h)))
  return (
    <div className="editor-split wide">
      <section className="card">
        <h2>La palabra o frase</h2>
        <Field label="Palabra o frase secreta (de 3 a 30 letras)">
          <input value={secret} maxLength={30} onChange={(e) => setSecret(e.target.value)} placeholder="Dios es amor" autoComplete="off" />
          <small className="muted">Puede tener varias palabras. Las tildes no importan.</small>
        </Field>
        <Field label={`Fallos permitidos: ${attempts}`}>
          <input type="range" min="4" max="10" value={attempts} onChange={(e) => setAttempts(Number(e.target.value))} />
          <small className="muted">Con más fallos permitidos es más fácil. Los puntos bajan con cada fallo.</small>
        </Field>
        <h3>Pistas (opcionales)</h3>
        {hints.slice(0, 2).map((h, i) => (
          <Field key={i} label={`Pista ${i + 1}: ${i === 0 ? 'se ve desde el inicio' : 'se abre tras 2 fallos'}`}>
            <input value={h} maxLength={200} onChange={(e) => setHint(i, e.target.value)} placeholder={i === 0 ? 'Es una frase de la Biblia' : ''} />
          </Field>
        ))}
      </section>
      <section className="card preview-card" aria-live="polite">
        <h2>Así lo verán</h2>
        {letters < 3 ? <p className="note">Escribe la palabra o frase y aquí verás el tablero.</p> : (
          <>
            <HangmanFigure errors={Math.min(shown, max)} max={max} />
            <p className="hangman-word preview" aria-hidden="true">
              {secret.split(/\s+/).filter(Boolean).map((w, i) => (
                <span key={i} className="hangman-wordgroup">{[...w].map((_, k) => <span key={k} className="hangman-cell" />)}</span>
              ))}
            </p>
            <Field label={`Mira cómo se dibuja: ${Math.min(shown, max)} de ${max} fallos`}>
              <input type="range" min="0" max={max} value={Math.min(shown, max)} onChange={(e) => setShown(Number(e.target.value))} />
            </Field>
          </>
        )}
      </section>
    </div>
  )
}
