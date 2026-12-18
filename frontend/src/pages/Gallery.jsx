import { useEffect, useState } from 'react'
import { api } from '../api/client.js'
import { useFetch } from '../api/useFetch.js'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from '../components/Icon.jsx'
import { Message, Status, formatDate } from '../components/ui.jsx'
import { useAction } from '../components/useAction.js'
import { prepareGalleryImage } from '../components/galleryImage.js'

// Formulario del comité: varias fotos a la vez, con un mismo texto opcional.
function Upload({ onDone }) {
  const { busy, message, run } = useAction()
  const [caption, setCaption] = useState('')
  const [progress, setProgress] = useState('')

  const send = (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    if (!files.length) return
    run(async () => {
      let sent = 0
      try {
        for (const file of files) {
          setProgress(`Subiendo ${sent + 1} de ${files.length}…`)
          const photo = await prepareGalleryImage(file)
          await api('/committee/gallery', { method: 'POST', body: { photo, caption: caption || null } })
          sent += 1
        }
      } catch (problem) {
        if (sent) onDone()
        throw new Error(`${problem.message}${sent ? ` (se subieron ${sent})` : ''}`)
      } finally {
        setProgress('')
      }
      setCaption('')
      onDone()
    }, 'Fotos publicadas.')
  }

  return (
    <section className="card">
      <h2>Subir recuerdos</h2>
      <label className="field">
        <span>Texto para estas fotos (opcional)</span>
        <input value={caption} maxLength={200} placeholder="Retiro de jóvenes 2026"
          onChange={(e) => setCaption(e.target.value)} />
      </label>
      <label className={`file-button ${busy ? 'disabled' : ''}`}>
        <Icon name="camera" size={18} />{progress || 'Elegir fotos'}
        <input type="file" accept="image/*" multiple disabled={busy} onChange={send} />
      </label>
      <Message value={message} />
    </section>
  )
}

// Foto en grande, con flechas y la tecla Escape.
function Viewer({ photos, index, onChange, onClose }) {
  const photo = photos[index]
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && index > 0) onChange(index - 1)
      if (e.key === 'ArrowRight' && index < photos.length - 1) onChange(index + 1)
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [index, photos.length, onChange, onClose])

  return (
    <div className="viewer" role="dialog" aria-label="Foto" onClick={onClose}>
      <button className="viewer-close" onClick={onClose} aria-label="Cerrar">×</button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={photo.url} alt={photo.caption ?? 'Recuerdo del grupo'} />
        <figcaption>
          {photo.caption && <strong>{photo.caption}</strong>}
          <small>{formatDate(photo.created_at)}</small>
        </figcaption>
      </figure>
      {index > 0 && (
        <button className="viewer-nav prev" aria-label="Anterior"
          onClick={(e) => { e.stopPropagation(); onChange(index - 1) }}>‹</button>
      )}
      {index < photos.length - 1 && (
        <button className="viewer-nav next" aria-label="Siguiente"
          onClick={(e) => { e.stopPropagation(); onChange(index + 1) }}>›</button>
      )}
    </div>
  )
}

// Cada foto ocupa más o menos ancho según su forma: así las filas se llenan solas
// y se reacomodan al cambiar el tamaño de la pantalla (ver styles/gallery.css).
function itemStyle(photo, measuredRatio) {
  const ratio = photo.width ? photo.width / photo.height : (measuredRatio ?? 4 / 3)
  return { '--r': ratio, flexGrow: ratio * 100 }
}

export default function Gallery() {
  const { user } = useAuth()
  const { data, error, reload } = useFetch('/gallery')
  const { busy, message, run } = useAction()
  const [open, setOpen] = useState(null)
  const [measured, setMeasured] = useState({}) // proporción de fotos antiguas, que no la traen guardada
  const committee = user.role === 'comite'

  const remove = async (photo) => {
    if (!window.confirm('¿Borrar esta foto de la galería?')) return
    if (await run(() => api(`/committee/gallery/${photo.id}`, { method: 'DELETE' }))) reload()
  }

  return (
    <>
      <h1>Galería</h1>
      <p className="muted">Recuerdos de nuestras actividades.</p>
      {committee && <Upload onDone={reload} />}
      <Message value={message} />
      <Status data={data} error={error} />
      {data?.length === 0 && (
        <p className="card muted">
          {committee ? 'Aún no hay fotos. Sube la primera con "Elegir fotos".' : 'Pronto verás aquí los recuerdos del grupo.'}
        </p>
      )}
      <ul className="gallery">
        {data?.map((photo, i) => (
          <li key={photo.id} style={itemStyle(photo, measured[photo.id])}>
            <button type="button" className="thumb" onClick={() => setOpen(i)}
              aria-label={`Ver foto${photo.caption ? `: ${photo.caption}` : ''}`}>
              <img src={photo.thumb_url} alt="" loading="lazy"
                onLoad={(e) => !photo.width && setMeasured((m) => ({ ...m, [photo.id]: e.target.naturalWidth / e.target.naturalHeight }))} />
              {photo.caption && <span>{photo.caption}</span>}
            </button>
            {committee && (
              <button type="button" className="thumb-delete" disabled={busy} onClick={() => remove(photo)}
                aria-label="Borrar foto" title="Borrar foto">×</button>
            )}
          </li>
        ))}
      </ul>
      {open !== null && data?.[open] && (
        <Viewer photos={data} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  )
}
