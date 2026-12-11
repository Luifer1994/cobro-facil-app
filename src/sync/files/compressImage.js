/**
 * Achica una foto antes de guardarla en el celular para subir: con señal mala, 150 KB suben y 4 MB no, y sin señal
 * ocupa poco mientras espera. Lado mayor 1200 px (lo mismo que deja el servidor, que la vuelve a optimizar a WebP).
 * Sale en WebP si el navegador sabe hacerlo (Android, Chrome) y si no en JPEG. La foto girada del celular sale derecha
 * (createImageBitmap respeta la orientación EXIF). Si no se puede (o no es imagen), devuelve el archivo tal cual.
 */
export const MAX_PHOTO_SIDE = 1200
export const PHOTO_QUALITY = 0.75
/** Una foto ya chica y de este peso o menos no se toca. */
const SMALL_ENOUGH = 250_000

const encode = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality))

export async function compressImage(file, { maxSide = MAX_PHOTO_SIDE, quality = PHOTO_QUALITY } = {}) {
  if (!file || !String(file.type).startsWith('image/') || typeof createImageBitmap !== 'function') return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size <= SMALL_ENOUGH) {
      bitmap.close?.()
      return file
    }
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    // Safari viejo no escribe WebP: toBlob devuelve PNG (pesado) o nada; entonces va JPEG.
    let blob = await encode(canvas, 'image/webp', quality)
    if (!blob || blob.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg', quality)
    canvas.width = canvas.height = 0
    if (!blob || blob.size >= file.size) return file
    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
    return new File([blob], `${(file.name || 'foto').replace(/\.\w+$/, '')}.${extension}`, { type: blob.type })
  } catch {
    return file
  }
}

/** Una URL para ver una foto guardada en el celular (`blob:`). Hay que soltarla con URL.revokeObjectURL. */
export const localFileUrl = (blob) => (blob ? URL.createObjectURL(blob) : null)
