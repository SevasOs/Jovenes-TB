// Dos opciones grandes: Hombre / Mujer.
const OPTIONS = [['hombre', 'Hombre'], ['mujer', 'Mujer']]

export default function GenderChoice({ value, onChange, legend = 'Soy' }) {
  return (
    <fieldset className="gender-choice">
      <legend>{legend}</legend>
      <div className="gender-options" role="radiogroup" aria-label={legend}>
        {OPTIONS.map(([key, label]) => (
          <label key={key} className={`gender-option ${key} ${value === key ? 'on' : ''}`}>
            <input type="radio" name="gender" value={key} checked={value === key} onChange={() => onChange(key)} required />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
