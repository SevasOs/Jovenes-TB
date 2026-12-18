// El dibujo del ahorcado. La horca se ve siempre; el muñeco se va trazando con cada fallo.
// Para cambiar el dibujo (otro muñeco, una torre, un barco…) edita solo STRUCTURE y BODY de abajo.
const STRUCTURE = [
  'M20 205H110',                       // base
  'M50 205V20',                        // poste
  'M50 20H140M50 52L82 20',            // viga y soporte
  'M140 20V50',                        // cuerda
]
const BODY = [
  'M140 50a18 18 0 1 0 .01 0',         // 1 cabeza
  'M140 86V140',                       // 2 cuerpo
  'M140 100L118 124',                  // 3 brazo izquierdo
  'M140 100L162 124',                  // 4 brazo derecho
  'M140 140L118 178',                  // 5 pierna izquierda
  'M140 140L162 178',                  // 6 pierna derecha
]

// Cuántas partes del muñeco se ven: con el último fallo permitido aparece completo.
export const stageOf = (errors, max) => Math.min(BODY.length, Math.ceil((errors * BODY.length) / max))

export default function HangmanFigure({ errors, max, label }) {
  const stage = stageOf(errors, max)
  return (
    <svg className="hangman-figure" viewBox="0 0 200 220" role="img" aria-label={label ?? `Dibujo del ahorcado: ${errors} de ${max} fallos`}>
      {STRUCTURE.map((d, i) => <path key={`s${i}`} d={d} className="fig-base" />)}
      {BODY.map((d, i) => <path key={i} d={d} pathLength="1" className={`fig-part ${i < stage ? 'on' : ''}`} />)}
    </svg>
  )
}
