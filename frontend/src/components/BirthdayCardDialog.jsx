// Ventana con la tarjeta de cumpleaños: vista previa, mensaje editable, descargar y compartir.
import { useEffect, useRef, useState } from 'react'
import { MESSAGES, SHOW_AGE } from '../theme/cumple.js'
import { canvasBlob, cardFileName, drawBirthdayCard } from './birthdayCard.js'

export default function BirthdayCardDialog({ person, turns, onGender, onClose }) {
  const defaults = MESSAGES[person.gender] ?? MESSAGES.sin
  const [message, setMessage] = useState(defaults[person.id % defaults.length])
  const [showAge, setShowAge] = useState(SHOW_AGE)
  const [preview, setPreview] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const canvas = useRef(null)
  const closeRef = useRef(null)

  // Si el comité define el género, el mensaje propuesto cambia solo si no lo había editado.
  const [edited, setEdited] = useState(false)
  useEffect(() => {
    if (!edited) { const list = MESSAGES[person.gender] ?? MESSAGES.sin; setMessage(list[person.id % list.length]) }
  }, [person.gender]) // eslint-disable-line react-hooks/exhaustive-deps

  // Vuelve a dibujar poco después de dejar de escribir.
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const drawn = await drawBirthdayCard(person, { message, age: showAge ? turns : null })
        if (cancelled) return
        canvas.current = drawn
        setPreview(drawn.toDataURL('image/png'))
        setProblem('')
      } catch { if (!cancelled) setProblem('No pudimos dibujar la tarjeta. Intenta de nuevo.') }
    }, 250)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [person, message, showAge, turns])

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const file = async () => new File([await canvasBlob(canvas.current)], cardFileName(person.name), { type: 'image/png' })

  const download = async () => {
    setBusy(true)
    try {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(await file())
      link.download = cardFileName(person.name)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 4000)
    } finally { setBusy(false) }
  }

  const share = async () => {
    setBusy(true)
    try { await navigator.share({ files: [await file()], title: `Cumpleaños de ${person.name.split(' ')[0]}` }) } catch { /* canceló */ } finally { setBusy(false) }
  }
  const canShare = typeof navigator !== 'undefined' && navigator.canShare && (() => { try { return navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] }) } catch { return false } })()

  return (
    <div className="cake-overlay" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cake-dialog" role="dialog" aria-modal="true" aria-label={`Tarjeta de cumpleaños de ${person.name}`}>
        <div className="cake-preview">
          {preview ? <img src={preview} alt={`Tarjeta de cumpleaños de ${person.name}`} /> : <p className="muted">Dibujando la tarjeta…</p>}
        </div>
        <div className="cake-side">
          <h2>Tarjeta para {person.name.split(' ')[0]}</h2>
          {!person.gender && (
            <div className="note">
              <p>Elige si es hombre o mujer para el color de la tarjeta.</p>
              <div className="row">
                <button type="button" className="secondary" onClick={() => onGender(person.id, 'hombre')}>Hombre (azul)</button>
                <button type="button" className="secondary" onClick={() => onGender(person.id, 'mujer')}>Mujer (rosada)</button>
              </div>
            </div>
          )}
          <label className="field">
            <span>Mensaje de la tarjeta</span>
            <textarea rows="5" maxLength={220} value={message} onChange={(e) => { setMessage(e.target.value); setEdited(true) }} />
          </label>
          <label className="check">
            <input type="checkbox" checked={showAge} onChange={(e) => setShowAge(e.target.checked)} />
            Mostrar la edad ({turns} años)
          </label>
          {problem && <p className="alert error" role="alert">{problem}</p>}
          <div className="row">
            <button type="button" disabled={!preview || busy} onClick={download}>Descargar imagen</button>
            {canShare && <button type="button" className="secondary" disabled={!preview || busy} onClick={share}>Compartir</button>}
            <button type="button" className="secondary" ref={closeRef} onClick={onClose}>Cerrar</button>
          </div>
          <p className="muted">Es una imagen vertical, lista para estados de WhatsApp o historias.</p>
        </div>
      </div>
    </div>
  )
}
