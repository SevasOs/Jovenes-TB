// Sopa de letras: toca la primera letra y luego la última de cada palabra.
import { useMemo, useState } from 'react'

export default function WordSearchPlayer({ data, onSubmit, busy, preview }) {
  const [start, setStart] = useState(null)
  const [found, setFound] = useState([]) // { word, r1, c1, r2, c2 }
  const [tip, setTip] = useState('Toca la primera letra de una palabra y luego la última.')

  const lit = useMemo(() => new Set(found.flatMap((f) => cells(f).map(([r, c]) => `${r}-${c}`))), [found])
  const done = new Set(found.map((f) => f.word))

  function cells({ r1, c1, r2, c2 }) {
    const n = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1))
    const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1)
    return Array.from({ length: n + 1 }, (_, i) => [r1 + dr * i, c1 + dc * i])
  }

  const tap = (r, c) => {
    if (!start) { setStart([r, c]); setTip('Ahora toca la última letra.'); return }
    const [r1, c1] = start
    setStart(null)
    if (r1 === r && c1 === c) { setTip('Toca la primera letra de una palabra y luego la última.'); return }
    const straight = r1 === r || c1 === c || Math.abs(r - r1) === Math.abs(c - c1)
    const word = straight ? cells({ r1, c1, r2: r, c2: c }).map(([y, x]) => data.grid[y][x]).join('') : ''
    const match = data.words.find((w) => w === word || w === [...word].reverse().join(''))
    if (!match) setTip('Esa no es una de las palabras. Intenta de nuevo.')
    else if (done.has(match)) setTip('Esa palabra ya la encontraste.')
    else {
      setFound((f) => [...f, { word: match, r1, c1, r2: r, c2: c }])
      setTip(`¡Encontraste ${match}!`)
    }
  }

  return (
    <section className="card">
      <p className="muted" role="status">{tip}</p>
      <div className="word-grid" style={{ '--n': data.size }}>
        {data.grid.flatMap((row, r) => [...row].map((letter, c) => (
          <button type="button" key={`${r}-${c}`}
            className={`${lit.has(`${r}-${c}`) ? 'found' : ''} ${start && start[0] === r && start[1] === c ? 'start' : ''}`}
            onClick={() => tap(r, c)} aria-label={`Letra ${letter}, fila ${r + 1}, columna ${c + 1}`}>
            {letter}
          </button>
        )))}
      </div>
      <h3>Palabras ({found.length} de {data.words.length})</h3>
      <ul className="word-list">
        {data.words.map((w) => <li key={w} className={done.has(w) ? 'done' : ''}>{w}</li>)}
      </ul>
      {!preview && (
        <button type="button" className="wide" disabled={busy}
          onClick={() => onSubmit({ found: found.map(({ r1, c1, r2, c2 }) => ({ r1, c1, r2, c2 })) })}>
          Terminar y enviar
        </button>
      )}
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se envía nada.</p>}
    </section>
  )
}
