// NOMBRES, TEXTOS, LOGO, MENÚS E ICONOS. Cambia solo lo que está entre comillas.

export const BRAND = 'Jovenes Tabernáculo de Bogotá'
export const CHURCH = '[Tabernaculo de Bogotá]'
export const CONTACT = '[correo o celular del comité]'

// Frase grande de la pantalla de entrada.
export const SLOGAN = 'Cada punto suma.'

// Logo: guarda la imagen en frontend/public/logo.png y escribe '/logo.png'.
// Con '' se muestra solo el nombre.
export const LOGO = '/logo1.png'

// Menú de cada rol: [ruta, texto, icono]. Cambia textos, iconos u orden;
// no cambies las rutas. Iconos disponibles: ver components/Icon.jsx
export const MENUS = {
  joven: [
    ['/inicio', 'Inicio', 'home'],
    ['/retos', 'Retos', 'flag'],
    ['/ranking', 'Ranking', 'podium'],
    ['/muro', 'Muro', 'wall'],
    ['/galeria', 'Galería', 'image'],
  ],
  comite: [
    ['/comite', 'Panel', 'panel'],
    ['/comite/revision', 'Revisar', 'check'],
    ['/comite/retos', 'Retos', 'flag'],
    ['/comite/puntos', 'Puntos', 'star'],
    ['/comite/usuarios', 'Jóvenes', 'people'],
    ['/ranking', 'Ranking', 'podium'],
    ['/galeria', 'Galería', 'image'],
    ['/comite/calendario', 'Cumples', 'calendar'],
    ['/comite/rankings', 'Rankings', 'podium'],
  ],
}

// Icono de cada tipo de reto. Su color está en theme.css
export const CHALLENGE_ICONS = {
  semanal: 'calendar',
  mensual: 'calendar',
  evento: 'star',
  lectura: 'book',
  servicio: 'heart',
  asistencia: 'people',
  otro: 'flag',
}
