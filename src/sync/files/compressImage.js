/**
 * Achica una foto antes de guardarla para subir: con señal mala, 300 KB suben y 4 MB no. Lado mayor 1600 px, JPEG 0,8.
 * Si el navegador no puede (o no es imagen), devuelve el archivo tal cual: el servidor la optimiza igual.
 */
export const MAX_PHOTO_SIDE = 1600

export async function compressImage(file, { maxSide = MAX_PHOTO_SIDE, quality = 0.8 } = {}) {
  if (!file || !String(file.type).startsWith('image/') || typeof createImageBitmap !== 'function') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 400_000) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], (file.name || 'foto').replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

/** Una URL para ver una foto guardada en el celular (`blob:`). Hay que soltarla con URL.revokeObjectURL. */
export const localFileUrl = (blob) => (blob ? URL.createObjectURL(blob) : null)
