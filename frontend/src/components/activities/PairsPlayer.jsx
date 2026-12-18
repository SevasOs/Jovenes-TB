// Emparejar: toca un elemento de la izquierda y luego su pareja de la derecha.
import { useState } from 'react'

export default function PairsPlayer({ data, onSubmit, busy, preview }) {
  const [pairs, setPairs] = useState({}) // índice izquierdo -> texto derecho
  const [selected, setSelected] = useState(null)
  const done = Object.keys(pairs).length
  const colorOfRight = Object.fromEntries(Object.entries(pairs).map(([i, text]) => [text, Number(i)]))

  const pickLeft = (i) => {
    if (pairs[i] !== undefined) {   // tocar uno ya unido lo suelta
      setPairs(({ [i]: _, ...rest }) => rest)
      setSelected(i)
    } else setSelected(selected === i ? null : i)
  }
  const pickRight = (text) => {
    if (selected === null) {        // tocar una pareja ya usada la suelta
      if (colorOfRight[text] !== undefined) setPairs(({ [colorOfRight[text]]: _, ...rest }) => rest)
      return
    }
    setPairs(({ ...p }) => {
      if (colorOfRight[text] !== undefined) delete p[colorOfRight[text]]
      return { ...p, [selected]: text }
    })
    setSelected(null)
  }

  const send = () => {
    if (done < data.left.length && !window.confirm(`Te faltan ${data.left.length - done} por unir. ¿Enviar así?`)) return
    onSubmit({ answers: pairs })
  }

  return (
    <section className="card">
      <p className="muted" role="status">
        {selected === null ? 'Toca un elemento de la izquierda y luego su pareja.' : 'Ahora toca su pareja en la columna de la derecha.'} ({done} de {data.left.length})
      </p>
      <div className="pairs">
        <ul>
          {data.left.map((text, i) => (
            <li key={i}>
              <button type="button" className={`pair-item c${i % 6} ${pairs[i] !== undefined ? 'linked' : ''} ${selected === i ? 'sel' : ''}`}
                aria-pressed={selected === i} onClick={() => pickLeft(i)}>{text}</button>
            </li>
          ))}
        </ul>
        <ul>
          {data.right.map((text) => {
            const owner = colorOfRight[text]
            return (
              <li key={text}>
                <button type="button" className={`pair-item ${owner !== undefined ? `linked c${owner % 6}` : ''}`} onClick={() => pickRight(text)}>{text}</button>
              </li>
            )
          })}
        </ul>
      </div>
      {!preview && <button type="button" className="wide-button" disabled={busy} onClick={send}>Terminar y enviar</button>}
      {preview && <p className="note">Vista previa: así lo verán los jóvenes. Aquí no se envía nada.</p>}
    </section>
  )
}
