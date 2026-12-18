// Recorta la imagen en cuadrado y la reduce antes de enviarla
// (las fotos de celular pesan varios MB).
const SIZE = 400

export function prepareImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const side = Math.min(image.width, image.height)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = SIZE
      const context = canvas.getContext('2d')
      context.fillStyle = 'white'
      context.fillRect(0, 0, SIZE, SIZE)
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No pudimos abrir esa imagen. Usa una foto JPG o PNG.'))
    }
    image.src = url
  })
}
