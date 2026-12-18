// Dibuja un crucigrama armado (vista del comité): casillas numeradas con sus letras.
export default function CrosswordGrid({ rows, cols, cells, words, hideLetters = false }) {
  const numbers = Object.fromEntries(words.map((w) => [`${w.r},${w.c}`, w.n]))
  return (
    <div className="cw-grid preview" style={{ '--cols': cols }} role="img" aria-label="Vista previa del crucigrama">
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
        const letter = cells[r][c]
        return (
          <span key={`${r}-${c}`} className={`cw-cell ${letter === '.' ? 'off' : ''}`}>
            {numbers[`${r},${c}`] && <i className="cw-num">{numbers[`${r},${c}`]}</i>}
            {letter !== '.' && !hideLetters && letter}
          </span>
        )
      }))}
    </div>
  )
}
