// Editor del crucigrama: palabra + pista en cada fila. A la derecha se ve cómo queda armado.
import Icon from '../Icon.jsx'
import CrosswordGrid from './CrosswordGrid.jsx'

export const newEntry = () => ({ word: '', clue: '' })

export default function CrosswordEditor({ entries, setEntries, layout, error, onShuffle }) {
  const set = (i, patch) => setEntries(entries.map((e, k) => (k === i ? { ...e, ...patch } : e)))
  const filled = entries.filter((e) => e.word.trim() && e.clue.trim()).length

  return (
    <div className="editor-split wide">
      <section className="card">
        <h2>Palabras y pistas</h2>
        <p className="muted">Escribe la palabra (sin tildes ni espacios) y la pista que verá el joven. Mínimo 3, máximo 15.</p>
        {entries.map((e, i) => (
          <div key={i} className="entry-row">
            <label className="field">
              <span>Palabra {i + 1}</span>
              <input value={e.word} maxLength={40} placeholder="Gracia" onChange={(ev) => set(i, { word: ev.target.value })} />
            </label>
            <label className="field grow">
              <span>Pista</span>
              <input value={e.clue} maxLength={200} placeholder="Favor que no merecemos" onChange={(ev) => set(i, { clue: ev.target.value })} />
            </label>
            <button type="button" className="link danger" aria-label={`Quitar la palabra ${i + 1}`}
              disabled={entries.length <= 3} onClick={() => setEntries(entries.filter((_, k) => k !== i))}>Quitar</button>
          </div>
        ))}
        {entries.length < 15 && (
          <button type="button" className="secondary with-icon" onClick={() => setEntries([...entries, newEntry()])}>
            <Icon name="plus" size={18} /> Agregar palabra
          </button>
        )}
      </section>

      <section className="card preview-card" aria-live="polite">
        <div className="row between">
          <h2>Así queda</h2>
          <button type="button" className="secondary with-icon" disabled={!layout} onClick={onShuffle}>
            <Icon name="shuffle" size={18} /> Reorganizar
          </button>
        </div>
        {filled < 3 && <p className="note">Completa 3 palabras con su pista y aquí aparecerá el crucigrama.</p>}
        {error && filled >= 3 && <p className="alert error" role="alert">{error}</p>}
        {layout && filled >= 3 && !error && (
          <>
            <CrosswordGrid {...layout} />
            <p className="muted">{layout.words.length} palabras en {layout.rows}×{layout.cols}. Si no te gusta el acomodo, pulsa Reorganizar: se guarda tal como lo ves.</p>
          </>
        )}
      </section>
    </div>
  )
}
