// Editor de "Adivina la palabra": palabra secreta, pistas e intentos.
import { Field } from '../ui.jsx'

const UNLOCK = ['Se ve desde el inicio', 'Se abre tras 2 intentos fallidos', 'Se abre tras 4 intentos fallidos']

export default function WordGuessEditor({ secret, setSecret, hints, setHints, attempts, setAttempts }) {
  const letters = [...secret.trim()].length
  const setHint = (i, value) => setHints(hints.map((h, k) => (k === i ? value : h)))
  return (
    <div className="editor-split wide">
      <section className="card">
        <h2>La palabra</h2>
        <Field label="Palabra secreta (de 3 a 12 letras, sin espacios)">
          <input value={secret} maxLength={30} onChange={(e) => setSecret(e.target.value.replace(/\s/g, ''))} placeholder="Perdón" autoComplete="off" />
          <small className="muted">Las tildes no importan: el joven puede escribirla con o sin ellas.</small>
        </Field>
        <Field label={`Intentos: ${attempts}`}>
          <input type="range" min="3" max="8" value={attempts} onChange={(e) => setAttempts(Number(e.target.value))} />
          <small className="muted">Menos intentos, más difícil. Los puntos bajan si la adivina en los últimos.</small>
        </Field>
        <h3>Pistas (opcionales)</h3>
        {hints.map((h, i) => (
          <Field key={i} label={`Pista ${i + 1}: ${UNLOCK[i].toLowerCase()}`}>
            <input value={h} maxLength={200} onChange={(e) => setHint(i, e.target.value)} placeholder={i === 0 ? 'Se pide cuando erramos' : ''} />
          </Field>
        ))}
      </section>
      <section className="card preview-card" aria-live="polite">
        <h2>Así lo verán</h2>
        {letters < 3 ? <p className="note">Escribe la palabra y aquí verás el tablero.</p> : (
          <>
            <div className="guess-board preview" style={{ '--len': letters }}>
              {Array.from({ length: attempts }, (_, r) => (
                <div key={r} className="guess-row">
                  {Array.from({ length: letters }, (_, c) => <span key={c} className="guess-box" />)}
                </div>
              ))}
            </div>
            <p className="muted">{letters} letras y {attempts} intentos.</p>
            {hints.some((h) => h.trim()) && (
              <ul className="hint-list">
                {hints.filter((h) => h.trim()).map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  )
}
