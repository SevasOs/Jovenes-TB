// Fechas de cumpleaños de los jóvenes (solo el comité las ve).
import { useMemo } from 'react'
import { useFetch } from '../api/useFetch.js'
import { usePhotos } from './photos.js'

export const DAY_MS = 86_400_000
export const startOfDay = (date = new Date()) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
export const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Quien nació un 29 de febrero lo celebra el 28 en los años que no son bisiestos.
export function celebrationDate(person, year) {
  const day = person.month === 1 && person.day === 29 && !isLeap(year) ? 28 : person.day
  return new Date(year, person.month, day)
}

// Próxima vez que cumple desde `from`: fecha, días que faltan y edad que cumple.
export function nextBirthday(person, from = startOfDay()) {
  let date = celebrationDate(person, from.getFullYear())
  if (date < from) date = celebrationDate(person, from.getFullYear() + 1)
  return { date, days: Math.round((date - from) / DAY_MS), turns: date.getFullYear() - person.year }
}

export const whenText = (days) => (days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : `En ${days} días`)

// { people, loading, error, reloadGenders }: todos los usuarios activos con fecha de nacimiento.
export function useBirthdays() {
  const users = useFetch('/committee/users')
  const genders = useFetch('/extra/genders') // sin el módulo genero.py, falla y solo quedan sin género
  const photos = usePhotos()
  const people = useMemo(() => (users.data ?? []).filter((u) => u.is_active && u.birth_date).map((u) => {
    const [year, month, day] = u.birth_date.split('-').map(Number)
    return { id: u.id, name: u.full_name, username: u.username, role: u.role, year, month: month - 1, day,
      gender: genders.data?.[u.id] ?? null, photo: photos[u.id] ?? null }
  }), [users.data, genders.data, photos])
  return { people, loading: !users.data && !users.error, error: users.error, genderMissingModule: Boolean(genders.error),
    reloadGenders: genders.reload }
}
