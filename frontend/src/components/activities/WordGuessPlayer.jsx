// Adivina la palabra: cada intento se valida en el servidor y queda guardado.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/client.js'

const ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM']
// Mayúscula sin tilde (la Ñ se conserva).
const clean = (ch) => { const up = ch.toUpperCase(); return up === 'Ñ' ? up : up.normalize('NFD').replace(/[\u0300-\u036f]/g, '') }

export default function WordGuessPlayer({ id, data, onDone, preview }) {
  const [guesses, setGuesses] = useState(data.guesses)
  const [hints, setHints] = useState(data.hints)
  const [typing, setTyping] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [end, setEnd] = useState(null) // respuesta del servidor cuando se terminó

  const done = Boolean(end)
  const length = data.length

  const submit = useCallback(async () => {
    if (busy || done || preview) return
    if (typing.length !== length) { setError(`Escribe una palabra de ${length} letras.`); return }
    setBusy(true); setError('')
    try {
      const r = await api(`/activities/${id}/guess`, { method: 'POST', body: { word: typing } })
      setGuesses(r.guesses); setHints(r.hints); setTyping('')
      if (r.done) setEnd(r)
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }, [busy, done, preview, typing, length, id])

  // Teclado del computador.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || done || preview) return
      if (e.key === 'Enter') { e.preventDefault(); submit() }
      else if (e.key === 'Backspace') setTyping((t) => t.slice(0, -1))
      else if (e.key.length === 1 && /\p{L}/u.test(e.key)) setTyping((t) => (t.length < length ? t + clean(e.key) : t))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submit, done, preview, length])

  // Mejor resultado conocido de cada letra, para colorear el teclado.
  const best = {}
  for (const g of guesses) [...g.word].forEach((ch, i) => { best[ch] = Math.max(best[ch] ?? -1, g.marks[i]) })

  const nextHint = hints.length < data.hints_total ? hints.length * 2 - guesses.length : null
  const press = (ch) => !done && !preview && setTyping((t) => (t.length < length ? t + ch : t))

  return (
    <section className="card guess">
      <div className="guess-board" style={{ '--len': length }} aria-live="polite">
        {Array.from({ length: data.attempts }, (_, r) => {
          const g = guesses[r]
          const word = g ? g.word : r === guesses.length ? typing : ''
          return (
            <div key={r} className="guess-row">
              {Array.from({ length }, (_, c) => (
                <span key={c} className={`guess-box ${g ? `m${g.marks[c]}` : word[c] ? 'typed' : ''}`}>{word[c] ?? ''}</span>
              ))}
            </div>
          )
        })}
      </div>

      {error && <p className="alert error" role="alert">{error}</p>}
      {done && (
        <div className={`alert ${end.solved ? 'ok' : 'error'}`} role="status">
          {end.solved ? '¡La adivinaste!' : 'Se acabaron los intentos.'}
          {end.secret && !end.solved && <> La palabra era <strong>{end.secret}</strong>.</>}
          <div><button type="button" onClick={() => onDone(end.result)}>Ver mi resultado</button></div>
        </div>
      )}

      {hints.length > 0 && (
        <ul className="hint-list">
          {hints.map((h, i) => <li key={i}><b>Pista {i + 1}:</b> {h}</li>)}
        </ul>
      )}
      {nextHint > 0 && !done && <p className="muted">Otra pista se abre en {nextHint} {nextHint === 1 ? 'intento' : 'intentos'}.</p>}

      <div className="kbd" aria-label="Teclado">
        {ROWS.map((row, i) => (
          <div key={row} className="kbd-row">
            {i === 2 && <button type="button" className="kbd-key wide" disabled={busy || done || preview} onClick={submit}>Enviar</button>}
            {[...row].map((ch) => (
              <button key={ch} type="button" className={`kbd-key ${best[ch] !== undefined ? `m${best[ch]}` : ''}`} onClick={() => press(ch)}>{ch}</button>
            ))}
            {i === 2 && <button type="button" className="kbd-key wide" aria-label="Borrar" onClick={() => setTyping((t) => t.slice(0, -1))}>⌫</button>}
          </div>
        ))}
      </div>
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se juega.</p>}
    </section>
  )
}
