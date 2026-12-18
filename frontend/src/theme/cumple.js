// TARJETA DE CUMPLEAÑOS. Colores, textos y mensajes de la tarjeta que se descarga como imagen.
// (Los colores de la pantalla del calendario están en theme/pages/comite-calendario.css)
import { BRAND } from './config.js'

export const TITLE = ['Feliz', 'Cumpleaños']   // las dos líneas grandes
export const FOOTER = BRAND                    // texto pequeño de abajo
export const SHOW_AGE = true                   // el círculo con "17 años" (se puede apagar en cada tarjeta)

// Colores por género. 'sin' se usa si todavía no se sabe si es hombre o mujer.
export const PALETTES = {
  mujer: {
    fondo1: '#fdf4ef', fondo2: '#f4d8cf', titulo: '#a9553f', texto: '#7a4636',
    globos: ['#d9937f', '#ecc0b2', '#f6e1da'], confeti: ['#e3b66f', '#d9937f', '#f6e3a6', '#fff4ec'],
    caja: '#f3e6d8', cinta: '#d6a45a',
  },
  hombre: {
    fondo1: '#eff6fd', fondo2: '#c9def3', titulo: '#27598f', texto: '#1f3f66',
    globos: ['#4a82c4', '#8db6e3', '#dce9f7'], confeti: ['#e3b66f', '#5f95d1', '#b9d4ef', '#ffffff'],
    caja: '#e2ecf6', cinta: '#d6a45a',
  },
  sin: {
    fondo1: '#fbf6ec', fondo2: '#ebdcc0', titulo: '#8a6a2c', texto: '#5e4a22',
    globos: ['#c9a24d', '#e3c98a', '#f4e8c9'], confeti: ['#c9a24d', '#e3c98a', '#fff6dc', '#b98f3a'],
    caja: '#f1e8d3', cinta: '#c9a24d',
  },
}

// Mensajes que se proponen (el comité puede editarlo antes de descargar). Se elige uno según la persona.
export const MESSAGES = {
  mujer: [
    'Que Dios te siga llenando de gozo, de fuerzas y de buenos motivos para sonreír. ¡Te queremos mucho!',
    'Gracias por tu alegría y por ser luz en nuestro grupo. Que este nuevo año de vida esté lleno de bendiciones.',
    'Hoy celebramos tu vida. Que el Señor te cuide, te guíe y cumpla los sueños de tu corazón.',
  ],
  hombre: [
    'Que Dios te dé sabiduría, fuerzas y valentía en este nuevo año de vida. ¡Gracias por ser parte de la familia!',
    'Gracias por tu amistad y tu ejemplo. Que el Señor te guarde y te bendiga siempre.',
    'Hoy celebramos tu vida. Que Dios te acompañe en cada paso y cumpla los sueños de tu corazón.',
  ],
  sin: [
    'Que Dios te bendiga y te guarde en este nuevo año de vida. ¡Gracias por ser parte de nuestro grupo!',
    'Hoy celebramos tu vida. Que el Señor te llene de gozo, de paz y de buenos momentos.',
  ],
}
