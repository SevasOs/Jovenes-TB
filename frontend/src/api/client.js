// Único lugar que habla con el backend: agrega el token y traduce los errores.
const TOKEN_KEY = 'jovenes_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('No hay conexión con el servidor.')
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    // Sesión vencida: avisamos al AuthContext para que cierre sesión.
    if (response.status === 401 && token) window.dispatchEvent(new Event('session-expired'))
    throw new Error(errorMessage(data))
  }
  return data
}

const FIELD_NAMES = {
  first_name: 'nombre', last_name: 'apellido', username: 'usuario', email: 'correo',
  password: 'contraseña', new_password: 'contraseña nueva', title: 'título',
  description: 'descripción', points: 'puntos', reason: 'motivo', note: 'nota',
  evidence_url: 'enlace', body: 'mensaje',
  birth_date: 'fecha de nacimiento', phone: 'celular', guardian_phone: 'celular del acudiente',
}

function errorMessage(data) {
  if (typeof data?.detail === 'string') return data.detail
  if (Array.isArray(data?.detail)) {
    // Reglas que afectan a todo el formulario (por ejemplo, falta el acudiente).
    const general = data.detail.find((e) => e.loc.length === 1)
    if (general) return general.msg.replace('Value error, ', '')
    const fields = data.detail.map((e) => FIELD_NAMES[e.loc.at(-1)] ?? e.loc.at(-1))
    return `Revisa estos campos: ${[...new Set(fields)].join(', ')}.`
  }
  return 'Ocurrió un error. Inténtalo de nuevo.'
}
