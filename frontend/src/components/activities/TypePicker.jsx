// Tarjetas para elegir el tipo de reto. Sus colores: --tipo-* en el archivo de colores de la pantalla.
import Icon from '../Icon.jsx'
import { GAME_KINDS } from './kinds.js'

export default function TypePicker({ value, onChange, kinds = GAME_KINDS }) {
  return (
    <fieldset className="type-picker wide">
      <legend>¿Qué tipo de reto es?</legend>
      <div className="type-grid" role="radiogroup">
        {kinds.map((k) => (
          <label key={k.key} className={`type-card ${value === k.key ? 'on' : ''}`}>
            <input type="radio" name="kind" value={k.key} checked={value === k.key} onChange={() => onChange(k.key)} />
            <span className="type-icon"><Icon name={k.icon} size={26} /></span>
            <strong>{k.label}</strong>
            <small>{k.text}</small>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
