// Crucigrama: toca una casilla y escribe. Las flechas se mueven; tocar de nuevo cambia entre horizontal y vertical.
import { useMemo, useRef, useState } from 'react'

// Quita las tildes pero conserva la Ñ.
const plain = (ch) => (ch === 'Ñ' ? ch : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
const STEP = { across: [0, 1], down: [1, 0] }

export default function CrosswordPlayer({ data, onSubmit, busy, preview }) {
  const [letters, setLetters] = useState({})
  const [cursor, setCursor] = useState(null) // { r, c, dir }
  const refs = useRef({})

  // Qué palabra (pista) pasa por cada casilla, y su número.
  const { byCell, numbers, cellsOf } = useMemo(() => {
    const byCell = {}, numbers = {}, cellsOf = {}
    for (const dir of ['across', 'down']) {
      for (const w of data[dir]) {
        const [dr, dc] = STEP[dir]
        cellsOf[`${dir}${w.n}`] = Array.from({ length: w.len }, (_, i) => `${w.r + dr * i},${w.c + dc * i}`)
        cellsOf[`${dir}${w.n}`].forEach((k) => { byCell[k] = { ...byCell[k], [dir]: w.n } })
        numbers[`${w.r},${w.c}`] = w.n
      }
    }
    return { byCell, numbers, cellsOf }
  }, [data])

  const active = (r, c) => data.mask[r][c] === '#'
  const focus = (r, c, dir) => {
    const here = byCell[`${r},${c}`] ?? {}
    setCursor({ r, c, dir: here[dir] ? dir : here.across ? 'across' : 'down' })
    refs.current[`${r},${c}`]?.focus()
  }
  const move = (r, c, dir, back = false) => {
    const [dr, dc] = STEP[dir]
    const s = back ? -1 : 1
    if (r + dr * s >= 0 && c + dc * s >= 0 && r + dr * s < data.rows && c + dc * s < data.cols && active(r + dr * s, c + dc * s)) focus(r + dr * s, c + dc * s, dir)
  }

  const typed = (r, c, raw) => {
    const letter = [...raw.toUpperCase()].reverse().find((ch) => /\p{L}/u.test(ch))
    const key = `${r},${c}`
    setLetters((l) => ({ ...l, [key]: letter ? plain(letter) : '' }))
    if (letter) move(r, c, cursor?.dir ?? 'across')
  }

  const keys = (e, r, c) => {
    const dir = cursor?.dir ?? 'across'
    const arrows = { ArrowRight: [0, 1, 'across'], ArrowLeft: [0, -1, 'across'], ArrowDown: [1, 0, 'down'], ArrowUp: [-1, 0, 'down'] }
    if (arrows[e.key]) {
      e.preventDefault()
      const [dr, dc, d] = arrows[e.key]
      if (r + dr >= 0 && c + dc >= 0 && r + dr < data.rows && c + dc < data.cols && active(r + dr, c + dc)) focus(r + dr, c + dc, d)
    } else if (e.key === 'Backspace' && !letters[`${r},${c}`]) {
      e.preventDefault()
      move(r, c, dir, true)
    }
  }

  const click = (r, c) => {
    const here = byCell[`${r},${c}`] ?? {}
    if (cursor && cursor.r === r && cursor.c === c && here.across && here.down) setCursor({ r, c, dir: cursor.dir === 'across' ? 'down' : 'across' })
    else setCursor({ r, c, dir: here[cursor?.dir] ? cursor.dir : here.across ? 'across' : 'down' })
  }

  const now = cursor ? byCell[`${cursor.r},${cursor.c}`]?.[cursor.dir] : null
  const inWord = new Set(now ? cellsOf[`${cursor.dir}${now}`] : [])
  const goClue = (dir, w) => focus(w.r, w.c, dir)
  const filled = Object.values(letters).filter(Boolean).length
  const total = Object.keys(byCell).length

  const clueList = (dir, title) => (
    <section>
      <h3>{title}</h3>
      <ol className="cw-clues">
        {data[dir].map((w) => (
          <li key={w.n}>
            <button type="button" className={cursor?.dir === dir && now === w.n ? 'now' : ''} onClick={() => goClue(dir, w)}>
              <b>{w.n}</b> {w.clue} <small>({w.len})</small>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )

  return (
    <div className="cw-layout wide">
      <section className="card">
        <div className="cw-grid" style={{ '--cols': data.cols }}>
          {Array.from({ length: data.rows }, (_, r) => Array.from({ length: data.cols }, (_, c) => {
            if (!active(r, c)) return <span key={`${r}-${c}`} className="cw-cell off" />
            const key = `${r},${c}`
            const here = cursor && cursor.r === r && cursor.c === c
            return (
              <label key={key} className={`cw-cell ${inWord.has(key) ? 'on-word' : ''} ${here ? 'here' : ''}`}>
                {numbers[key] && <i className="cw-num">{numbers[key]}</i>}
                <input ref={(el) => { refs.current[key] = el }} value={letters[key] ?? ''} maxLength={2} inputMode="text" autoComplete="off"
                  autoCapitalize="characters" aria-label={`Fila ${r + 1}, columna ${c + 1}`}
                  onChange={(e) => typed(r, c, e.target.value)} onKeyDown={(e) => keys(e, r, c)}
                  onFocus={() => click(r, c)} onClick={() => here && click(r, c)} />
              </label>
            )
          }))}
        </div>
        <p className="muted" role="status">{filled} de {total} casillas llenas. Toca una casilla otra vez para cambiar de dirección.</p>
      </section>
      <div className="cw-side card">
        {clueList('across', 'Horizontales')}
        {clueList('down', 'Verticales')}
      </div>
      {!preview && (
        <button type="button" className="wide-button" disabled={busy}
          onClick={() => onSubmit({ answers: letters })}>Terminar y enviar</button>
      )}
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se envía nada.</p>}
    </div>
  )
}
