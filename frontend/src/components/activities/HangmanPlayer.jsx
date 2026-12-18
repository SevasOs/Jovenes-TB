// Ahorcado: cada letra se valida en el servidor y queda guardada.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/client.js'
import HangmanFigure from './HangmanFigure.jsx'

const ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM']
// Mayúscula sin tilde (la Ñ se conserva).
const clean = (ch) => { const up = ch.toUpperCase(); return up === 'Ñ' ? up : up.normalize('NFD').replace(/[\u0300-\u036f]/g, '') }

export default function HangmanPlayer({ id, data, onDone, preview }) {
  const [state, setState] = useState(data)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [end, setEnd] = useState(null)
  const done = Boolean(end)
  const tried = new Set([...state.wrong, ...state.right])

  const press = useCallback(async (letter) => {
    if (busy || done || preview || tried.has(letter)) return
    setBusy(true); setError('')
    try {
      const r = await api(`/activities/${id}/letter`, { method: 'POST', body: { letter } })
      setState(r)
      if (r.done) setEnd(r)
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }, [busy, done, preview, tried, id])

  // Teclado del computador.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.length === 1 && /\p{L}/u.test(e.key)) press(clean(e.key))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  // Palabras separadas, para que la frase se pueda partir en líneas.
  const words = state.pattern.join('').split(' ').map((w) => [...w])
  const nextHint = state.hints.length < state.hints_total ? state.hints.length * 2 - state.wrong.length : null

  return (
    <section className="card hangman">
      <div className="hangman-top">
        <HangmanFigure errors={state.wrong.length} max={state.max_errors} />
        <div className="hangman-info">
          <p className="hangman-count" role="status">Fallos: <strong>{state.wrong.length}</strong> de {state.max_errors}</p>
          {state.wrong.length > 0 && (
            <p className="hangman-wrong" aria-label="Letras falladas">{state.wrong.map((l) => <span key={l}>{l}</span>)}</p>
          )}
          {state.hints.length > 0 && (
            <ul className="hint-list">{state.hints.map((h, i) => <li key={i}><b>Pista {i + 1}:</b> {h}</li>)}</ul>
          )}
          {nextHint > 0 && !done && <p className="muted">Otra pista se abre en {nextHint} {nextHint === 1 ? 'fallo' : 'fallos'}.</p>}
        </div>
      </div>

      <p className="hangman-word" aria-label="Palabra o frase secreta">
        {words.map((w, i) => (
          <span key={i} className="hangman-wordgroup">
            {w.map((ch, k) => <span key={k} className={`hangman-cell ${ch !== '_' ? 'shown' : ''}`}>{ch === '_' ? '' : ch}</span>)}
          </span>
        ))}
      </p>

      {error && <p className="alert error" role="alert">{error}</p>}
      {done && (
        <div className={`alert ${end.solved ? 'ok' : 'error'}`} role="status">
          {end.solved ? '¡Lo descubriste!' : 'Se acabaron los fallos permitidos.'}
          <div><button type="button" onClick={() => onDone(end.result)}>Ver mi resultado</button></div>
        </div>
      )}

      <div className="kbd" aria-label="Teclado">
        {ROWS.map((row) => (
          <div key={row} className="kbd-row">
            {[...row].map((ch) => (
              <button key={ch} type="button" disabled={done || preview || busy || tried.has(ch)}
                className={`kbd-key ${state.right.includes(ch) ? 'hit' : state.wrong.includes(ch) ? 'miss' : ''}`}
                onClick={() => press(ch)}>{ch}</button>
            ))}
          </div>
        ))}
      </div>
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se juega.</p>}
    </section>
  )
}
