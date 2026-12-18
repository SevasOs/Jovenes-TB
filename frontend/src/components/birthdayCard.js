// Dibuja la tarjeta de cumpleaños en un <canvas> de 1080 x 1920 (formato historia de WhatsApp / Instagram).
// Colores y textos: theme/cumple.js. Para cambiar el dibujo (globos, marco, cajas) edita las funciones de abajo.
import '@fontsource-variable/dancing-script'
import { FOOTER, PALETTES, TITLE } from '../theme/cumple.js'

export const CARD_W = 1080
export const CARD_H = 1920
const SCRIPT = '"Dancing Script Variable", cursive'
const SERIF = 'Georgia, "Times New Roman", serif'

// Números "al azar" que siempre dan lo mismo para la misma persona: la tarjeta no cambia cada vez.
function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (hex, other, amount) => {
  const a = rgb(hex), b = rgb(other)
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * amount)).join(',')})`
}
const lighten = (hex, amount) => mix(hex, '#ffffff', amount)
const darken = (hex, amount) => mix(hex, '#000000', amount)

const loadImage = (src) => new Promise((resolve, reject) => {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = src
})

function wrap(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) { lines.push(line); line = word } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function outlined(ctx, text, x, y, fill, width = 18) {
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = width
  ctx.strokeText(text, x, y)
  ctx.fillStyle = fill
  ctx.fillText(text, x, y)
}

function confetti(ctx, colors, rand, count) {
  for (let i = 0; i < count; i += 1) {
    const x = rand() * CARD_W
    const y = (rand() ** 1.7) * CARD_H * 0.8 // más confeti arriba que abajo
    const size = 10 + rand() * 22
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rand() * Math.PI * 2)
    ctx.globalAlpha = 0.55 + rand() * 0.45
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)]
    if (rand() < 0.25) { ctx.beginPath(); ctx.arc(0, 0, size / 3, 0, Math.PI * 2); ctx.fill() } else ctx.fillRect(-size / 2, -size / 4, size, size / 2)
    ctx.restore()
  }
}

function balloon(ctx, x, y, r, color, tilt) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)
  ctx.strokeStyle = 'rgba(110,80,60,.5)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, r * 1.25)
  ctx.bezierCurveTo(-34, r * 1.25 + 120, 40, r * 1.25 + 250, -8, r * 1.25 + 400)
  ctx.stroke()
  const gradient = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.3)
  gradient.addColorStop(0, lighten(color, 0.6))
  gradient.addColorStop(0.45, color)
  gradient.addColorStop(1, darken(color, 0.28))
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.ellipse(0, 0, r, r * 1.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,.5)'
  ctx.beginPath()
  ctx.ellipse(-r * 0.4, -r * 0.5, r * 0.15, r * 0.3, -0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = darken(color, 0.25)
  ctx.beginPath()
  ctx.moveTo(0, r * 1.2)
  ctx.lineTo(-12, r * 1.2 + 20)
  ctx.lineTo(12, r * 1.2 + 20)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function gift(ctx, x, y, size, box, ribbon) {
  const lid = size * 0.28
  ctx.save()
  ctx.translate(x, y)
  ctx.shadowColor = 'rgba(0,0,0,.18)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 10
  ctx.fillStyle = box
  ctx.fillRect(-size / 2, -size, size, size)
  ctx.shadowColor = 'transparent'
  ctx.fillStyle = darken(box, 0.06)
  ctx.fillRect(-size / 2 - 8, -size - lid * 0.2, size + 16, lid)
  ctx.fillStyle = ribbon
  ctx.fillRect(-size * 0.09, -size - lid * 0.2, size * 0.18, size + lid * 0.2)
  ctx.fillStyle = darken(ribbon, 0.1)
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(dir * size * 0.2, -size - lid * 0.55, size * 0.22, size * 0.13, dir * -0.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = ribbon
  ctx.beginPath()
  ctx.arc(0, -size - lid * 0.2, size * 0.08, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * person: { id, name, gender, photo }  ·  options: { message, age (número o null) }
 * Devuelve el <canvas> ya dibujado.
 */
export async function drawBirthdayCard(person, { message, age }) {
  const palette = PALETTES[person.gender] ?? PALETTES.sin
  const rand = random(person.id * 7919 + 13)
  await Promise.all([
    document.fonts.load(`700 120px ${SCRIPT}`),
    person.photo ? loadImage(person.photo).catch(() => null) : null,
  ]).then(([, image]) => { person = { ...person, image } })

  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'

  // Fondo
  const sky = ctx.createLinearGradient(0, 0, 0, CARD_H)
  sky.addColorStop(0, palette.fondo1)
  sky.addColorStop(1, palette.fondo2)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  const glow = ctx.createRadialGradient(CARD_W / 2, 700, 40, CARD_W / 2, 700, 900)
  glow.addColorStop(0, 'rgba(255,255,255,.75)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  confetti(ctx, palette.confeti, rand, 150)

  // Título
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 190px ${SCRIPT}`
  outlined(ctx, TITLE[0], CARD_W / 2, 270, palette.titulo)
  ctx.font = `700 205px ${SCRIPT}`
  outlined(ctx, TITLE[1], CARD_W / 2, 460, palette.titulo)

  // Globos detrás del marco
  const [c0, c1, c2] = palette.globos
  balloon(ctx, 70, 930, 100, c2, 0.05)
  balloon(ctx, 1010, 880, 95, c2, -0.05)
  balloon(ctx, 150, 700, 125, c0, 0.08)
  balloon(ctx, 940, 690, 120, c0, -0.08)
  balloon(ctx, 130, 1250, 105, c1, 0.1)
  balloon(ctx, 960, 1230, 110, c1, -0.1)

  // Marco tipo foto instantánea, un poco girado
  ctx.save()
  ctx.translate(CARD_W / 2, 1000)
  ctx.rotate(-0.06)
  ctx.shadowColor = 'rgba(0,0,0,.28)'
  ctx.shadowBlur = 44
  ctx.shadowOffsetY = 22
  ctx.fillStyle = '#ffffff'
  roundRect(ctx, -360, -430, 720, 860, 10)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.save()
  roundRect(ctx, -310, -380, 620, 620, 4)
  ctx.clip()
  if (person.image) {
    const side = Math.min(person.image.width, person.image.height)
    ctx.drawImage(person.image, (person.image.width - side) / 2, (person.image.height - side) / 2, side, side, -310, -380, 620, 620)
  } else {
    ctx.fillStyle = palette.globos[1]
    ctx.fillRect(-310, -380, 620, 620)
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 260px ${SCRIPT}`
    ctx.fillText(person.name.trim()[0]?.toUpperCase() ?? '', 0, -20)
  }
  ctx.restore()
  // Chinche
  ctx.fillStyle = palette.titulo
  ctx.shadowColor = 'rgba(0,0,0,.3)'
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.arc(0, -400, 30, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.fillStyle = 'rgba(255,255,255,.4)'
  ctx.beginPath()
  ctx.arc(-9, -409, 9, 0, Math.PI * 2)
  ctx.fill()
  // Nombre sobre el borde inferior de la foto
  const first = person.name.trim().split(/\s+/)[0]
  let size = 210
  ctx.font = `700 ${size}px ${SCRIPT}`
  while (ctx.measureText(first).width > 600 && size > 70) { size -= 6; ctx.font = `700 ${size}px ${SCRIPT}` }
  outlined(ctx, first, 0, 330, palette.titulo, 16)
  // Edad
  if (age) {
    ctx.fillStyle = palette.titulo
    ctx.shadowColor = 'rgba(0,0,0,.25)'
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.arc(300, -330, 92, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowColor = 'transparent'
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(300, -330, 80, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 78px ${SERIF}`
    ctx.fillText(String(age), 300, -314)
    ctx.font = `600 28px ${SERIF}`
    ctx.fillText('años', 300, -274)
  }
  ctx.restore()

  // Mensaje
  ctx.fillStyle = palette.texto
  ctx.font = `400 46px ${SERIF}`
  const lines = wrap(ctx, message, 680)
  lines.slice(0, 5).forEach((line, i) => ctx.fillText(line, CARD_W / 2, 1560 + i * 62))

  // Cajas de regalo y pie
  gift(ctx, 150, 1930, 190, palette.caja, palette.cinta)
  gift(ctx, 930, 1930, 220, palette.caja, palette.cinta)
  ctx.font = `600 38px ${SERIF}`
  ctx.fillStyle = palette.texto
  ctx.globalAlpha = 0.85
  ctx.fillText(FOOTER, CARD_W / 2, 1860)
  ctx.globalAlpha = 1
  return canvas
}

export const canvasBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))

// Nombre de archivo sin tildes ni símbolos.
export const cardFileName = (name) => `Cumpleanos-${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`
