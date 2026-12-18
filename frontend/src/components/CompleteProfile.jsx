// Pide el género y la foto a quien todavía no los tiene (cuentas creadas antes de que fueran obligatorios).
// Para no exigirlo: theme/registro-config.js
import { useEffect, useState } from 'react'
import { api } from '../api/client.js'
import { EXIGIR_PERFIL_COMPLETO } from '../theme/registro-config.js'
import GenderChoice from './GenderChoice.jsx'
import PhotoPicker from './PhotoPicker.jsx'
import { Message } from './ui.jsx'
import { saveMyPhoto } from './photos.js'
import { useAction } from './useAction.js'

export default function CompleteProfile() {
  const [state, setState] = useState(null) // { gender, has_photo }
  const [gender, setGender] = useState('')
  const [photo, setPhoto] = useState('')
  const { busy, message, run } = useAction()

  useEffect(() => {
    if (!EXIGIR_PERFIL_COMPLETO) return
    api('/extra/me').then(setState).catch(() => {}) // sin el módulo genero.py no se pide nada
  }, [])

  if (!state || (state.gender && state.has_photo)) return null

  const save = (e) => {
    e.preventDefault()
    run(async () => {
      if (!state.gender) await api('/extra/me', { method: 'PUT', body: { gender } })
      if (!state.has_photo) await saveMyPhoto(photo)
      setState({ gender: state.gender || gender, has_photo: true })
    })
  }

  return (
    <div className="completar" role="presentation">
      <form className="completar-card" role="dialog" aria-modal="true" aria-labelledby="completar-title" onSubmit={save}>
        <h2 id="completar-title">Completa tu perfil</h2>
        <p className="muted">Para seguir necesitamos {!state.gender && !state.has_photo ? 'tu género y tu foto' : !state.gender ? 'tu género' : 'tu foto'}. Solo se hace una vez.</p>
        {!state.gender && <GenderChoice value={gender} onChange={setGender} />}
        {!state.has_photo && <PhotoPicker required value={photo} onChange={setPhoto} />}
        <Message value={message} />
        <button disabled={busy || (!state.gender && !gender) || (!state.has_photo && !photo)}>Guardar y continuar</button>
      </form>
    </div>
  )
}
