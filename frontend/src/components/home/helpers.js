// Textos de fecha para las pantallas de inicio.
const HOUR = 3_600_000
const DAY = 24 * HOUR

const short = (iso) => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' })

// "Vence en 2 días". urgent = quedan menos de 48 horas.
export function dueInfo(iso) {
  if (!iso) return null
  const left = new Date(iso).getTime() - Date.now()
  if (left < 0) return { text: 'Cerrado', urgent: false }
  if (left < DAY) return { text: `Vence en ${Math.max(1, Math.round(left / HOUR))} h`, urgent: true }
  const days = Math.ceil(left / DAY)
  if (days <= 7) return { text: `Vence en ${days} días`, urgent: days <= 2 }
  return { text: `Hasta el ${short(iso)}`, urgent: false }
}

// "hace 5 min", "hace 3 h", "hace 2 d" o la fecha si ya pasó una semana.
export function timeAgo(iso) {
  const passed = Date.now() - new Date(iso).getTime()
  if (passed < 60_000) return 'ahora'
  if (passed < HOUR) return `hace ${Math.round(passed / 60_000)} min`
  if (passed < DAY) return `hace ${Math.round(passed / HOUR)} h`
  if (passed < 7 * DAY) return `hace ${Math.round(passed / DAY)} d`
  return short(iso)
}

export const isRecent = (iso, days = 3) => Date.now() - new Date(iso).getTime() < days * DAY

// Retos que se pueden hacer hoy: activos y sin vencer.
export const isOpen = (challenge) =>
  challenge.is_active && (!challenge.due_date || new Date(challenge.due_date).getTime() >= Date.now())

// Primero los que vencen antes; los que no vencen, al final.
export const byDeadline = (a, b) =>
  (a.due_date ? new Date(a.due_date).getTime() : Infinity) - (b.due_date ? new Date(b.due_date).getTime() : Infinity)
