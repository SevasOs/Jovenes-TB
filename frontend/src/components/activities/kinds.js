// Los tipos de reto que el comité puede crear. Para cambiar un nombre, un texto o un icono, edítalo aquí.
// Iconos disponibles: components/Icon.jsx
export const GAME_KINDS = [
  { key: 'normal', label: 'Reto normal', icon: 'flag',
    text: 'Los jóvenes envían una respuesta, un enlace o confirman que participaron, y tú lo revisas.' },
  { key: 'cuestionario', label: 'Cuestionario', icon: 'quiz',
    text: 'Preguntas de una o varias respuestas, verdadero o falso, respuesta corta, ordenar y abiertas.' },
  { key: 'sopa', label: 'Sopa de letras', icon: 'search',
    text: 'Escribes las palabras y la cuadrícula se arma sola.' },
  { key: 'crucigrama', label: 'Crucigrama', icon: 'grid',
    text: 'Escribes cada palabra con su pista y el sistema las cruza y las numera.' },
  { key: 'palabra', label: 'Adivina la palabra', icon: 'letters',
    text: 'Una palabra secreta, intentos limitados y pistas que se abren si les cuesta.' },
  { key: 'ahorcado', label: 'Ahorcado', icon: 'hangman',
    text: 'Descubren la palabra o frase letra por letra, con un número de fallos permitidos.' },
  { key: 'parejas', label: 'Emparejar', icon: 'link',
    text: 'Unen cada elemento con su pareja: personaje y hecho, versículo y libro…' },
  { key: 'completar', label: 'Completar la frase', icon: 'blank',
    text: 'Un texto con espacios en blanco que llenan con un banco de palabras o escribiendo.' },
]

// Nombre corto de cada tipo (el reto normal no tiene).
export const KIND_LABEL = Object.fromEntries(GAME_KINDS.filter((k) => k.key !== 'normal').map((k) => [k.key, k.label]))
// Cuántos intentos tiene un reto, en palabras (para las tarjetas). Vacío si no aplica.
export function limitText(a) {
  if (!a) return ''
  if (a.kind === 'palabra' && a.limit) return `${a.limit} intentos`
  if (a.kind === 'ahorcado' && a.limit) return `${a.limit} fallos permitidos`
  return a.max_tries > 1 ? `${a.max_tries} intentos` : ''
}
export const KIND_ICON = Object.fromEntries(GAME_KINDS.map((k) => [k.key, k.icon]))
