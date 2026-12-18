// Editor de la sopa de letras: el comité escribe las palabras y el sistema arma la cuadrícula.
import { Field } from '../ui.jsx'
import Icon from '../Icon.jsx'

export function Grid({ grid }) {
  return (
    <div className="word-grid preview" style={{ '--n': grid.length }} role="img" aria-label="Vista previa de la sopa de letras">
      {grid.flatMap((row, r) => [...row].map((letter, c) => <span key={`${r}-${c}`}>{letter}</span>))}
    </div>
  )
}

export default function WordsEditor({ words, setWords, difficulty, setDifficulty, layout, error, onShuffle }) {
  const count = words.split('\n').filter((w) => w.trim()).length
  return (
    <div className="editor-split wide">
      <section className="card">
        <h2>Palabras</h2>
        <Field label="Una palabra por línea (de 3 a 14 letras, máximo 20)">
          <textarea rows="10" value={words} onChange={(e) => setWords(e.target.value)} placeholder={'Paz\nAmor\nGracia'} />
          <small className="muted">Las tildes se quitan solas. Sin espacios dentro de una palabra.</small>
        </Field>
        <Field label="Dificultad">
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="facil">Fácil: horizontal y vertical</option>
            <option value="media">Media: también en diagonal</option>
            <option value="dificil">Difícil: también al revés</option>
          </select>
        </Field>
      </section>
      <section className="card preview-card" aria-live="polite">
        <div className="row between">
          <h2>Así queda</h2>
          <button type="button" className="secondary with-icon" disabled={!layout} onClick={onShuffle}>
            <Icon name="shuffle" size={18} /> Reorganizar
          </button>
        </div>
        {count < 3 && <p className="note">Escribe al menos 3 palabras y aquí verás la sopa de letras.</p>}
        {error && count >= 3 && <p className="alert error" role="alert">{error}</p>}
        {layout && count >= 3 && !error && (
          <>
            <Grid grid={layout.grid} />
            <p className="muted">Se guarda tal como la ves. Si no te gusta, pulsa Reorganizar.</p>
          </>
        )}
      </section>
    </div>
  )
}
