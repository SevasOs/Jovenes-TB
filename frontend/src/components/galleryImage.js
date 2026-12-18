// Prepara la foto para enviarla SIN perder calidad:
// si ya es JPG, PNG o WEBP y no es enorme, se envía el archivo original tal cual.
// Solo las fotos muy pesadas se reducen (a 4096 px y calidad 95%).
const ORIGINAL_LIMIT = 9 * 1024 * 1024
const MAX_SIDE = 4096

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`No pudimos leer "${file.name}".`))
    reader.readAsDataURL(file)
  })

export async function prepareGalleryImage(file) {
  if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= ORIGINAL_LIMIT) return readAsDataUrl(file)
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.width * scale)
      canvas.height = Math.round(image.height * scale)
      const context = canvas.getContext('2d')
      context.fillStyle = 'white'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.95))
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`No pudimos abrir "${file.name}". Usa fotos JPG o PNG.`))
    }
    image.src = url
  })
}
