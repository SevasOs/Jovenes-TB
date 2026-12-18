// Editor de "Emparejar": cada fila es una pareja correcta. Al jugar, la columna derecha sale mezclada.
import Icon from '../Icon.jsx'

export const newPair = () => ({ left: '', right: '' })

export default function PairsEditor({ pairs, setPairs }) {
  const set = (i, patch) => setPairs(pairs.map((p, k) => (k === i ? { ...p, ...patch } : p)))
  return (
    <section className="card">
      <h2>Parejas</h2>
      <p className="muted">Escribe cada pareja correcta, de 2 a 10. En el juego la columna derecha aparece mezclada.</p>
      {pairs.map((p, i) => (
        <div key={i} className="entry-row pair-row">
          <label className="field grow">
            <span>Elemento {i + 1}</span>
            <input value={p.left} maxLength={200} placeholder="Moisés" onChange={(e) => set(i, { left: e.target.value })} />
          </label>
          <span className="pair-arrow" aria-hidden="true">↔</span>
          <label className="field grow">
            <span>Su pareja</span>
            <input value={p.right} maxLength={200} placeholder="Mar Rojo" onChange={(e) => set(i, { right: e.target.value })} />
          </label>
          <button type="button" className="link danger" aria-label={`Quitar la pareja ${i + 1}`}
            disabled={pairs.length <= 2} onClick={() => setPairs(pairs.filter((_, k) => k !== i))}>Quitar</button>
        </div>
      ))}
      {pairs.length < 10 && (
        <button type="button" className="secondary with-icon" onClick={() => setPairs([...pairs, newPair()])}>
          <Icon name="plus" size={18} /> Agregar pareja
        </button>
      )}
    </section>
  )
}
