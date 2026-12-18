// Editor de "Completar la frase": escribes el texto y marcas las respuestas con [[dobles corchetes]].
import { useRef } from 'react'
import { Field } from '../ui.jsx'

const BLANK = /\[\[(.+?)\]\]/g

// Parte el texto en trozos de texto y espacios para la vista previa.
export function parts(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(BLANK)) {
    if (m.index > last) out.push({ t: text.slice(last, m.index) })
    out.push({ blank: m[1].split('|')[0].trim() })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ t: text.slice(last) })
  return out
}

export default function FillEditor({ text, setText, useBank, setUseBank, distractors, setDistractors }) {
  const area = useRef(null)
  const blanks = [...text.matchAll(BLANK)].length

  // Convierte en espacio las palabras que tengas seleccionadas.
  const wrap = () => {
    const el = area.current
    const { selectionStart: a, selectionEnd: b } = el
    if (a === b) return
    setText(`${text.slice(0, a)}[[${text.slice(a, b)}]]${text.slice(b)}`)
  }

  return (
    <div className="editor-split wide">
      <section className="card">
        <h2>El texto</h2>
        <Field label="Escribe la frase o el versículo">
          <textarea ref={area} rows="8" value={text} maxLength={3000} onChange={(e) => setText(e.target.value)}
            placeholder="En el principio creó [[Dios]] los [[cielos]] y la tierra." />
        </Field>
        <button type="button" className="secondary" onClick={wrap}>Convertir lo seleccionado en espacio</button>
        <p className="muted">Selecciona una palabra y pulsa el botón, o escríbela entre [[dobles corchetes]]. Si acepta varias respuestas, sepáralas con una barra: [[Dios|el Señor]].</p>
        <label className="check">
          <input type="checkbox" checked={useBank} onChange={(e) => setUseBank(e.target.checked)} />
          Dar un banco de palabras (si no, el joven escribe la respuesta)
        </label>
        {useBank && (
          <Field label="Palabras de más para confundir (una por línea, opcional)">
            <textarea rows="3" value={distractors} onChange={(e) => setDistractors(e.target.value)} placeholder={'Tierra\nMar'} />
          </Field>
        )}
      </section>
      <section className="card preview-card" aria-live="polite">
        <h2>Así lo verán</h2>
        {blanks === 0 ? <p className="note">Marca al menos una respuesta con [[corchetes]] y aquí verás los espacios.</p> : (
          <p className="fill-text pre">
            {parts(text).map((p, i) => (p.blank !== undefined
              ? <span key={i} className="blank preview" style={{ '--w': `${Math.max(4, p.blank.length)}ch` }} />
              : <span key={i}>{p.t}</span>))}
          </p>
        )}
        {blanks > 0 && <p className="muted">{blanks} {blanks === 1 ? 'espacio' : 'espacios'}.</p>}
      </section>
    </div>
  )
}
