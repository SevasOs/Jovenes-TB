// Piezas pequeñas que se repiten en varias pantallas.
export function Status({ data, error }) {
  if (error) return <p className="alert error" role="alert">{error}</p>
  if (!data) return <p className="muted">Cargando…</p>
  return null
}

export function Message({ value }) {
  if (!value) return null
  return <p className={`alert ${value.ok ? 'ok' : 'error'}`} role="status">{value.text}</p>
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}

export function Stat({ label, value }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })
