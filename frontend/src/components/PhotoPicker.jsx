// Selector de foto del registro. Con required, no se puede quitar sin poner otra.
import { useState } from 'react'
import Icon from './Icon.jsx'
import { prepareImage } from './photo.js'

export default function PhotoPicker({ value, onChange, required = false }) {
  const [error, setError] = useState('')

  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = '' // permite volver a elegir la misma foto
    if (!file) return
    try {
      onChange(await prepareImage(file))
      setError('')
    } catch (problem) {
      setError(problem.message)
    }
  }

  return (
    <div className="photo-picker">
      <label className="photo-circle">
        {value ? <img src={value} alt="Tu foto de perfil" /> : <Icon name="camera" size={34} />}
        <input type="file" accept="image/*" onChange={pick} />
        <span>{value ? 'Cambiar foto' : required ? 'Subir tu foto (obligatoria)' : 'Subir foto (opcional)'}</span>
      </label>
      {value && !required && <button type="button" className="link" onClick={() => onChange('')}>Quitar</button>}
      <small>La verán los demás jóvenes y el comité.</small>
      {error && <p className="alert error" role="alert">{error}</p>}
    </div>
  )
}
