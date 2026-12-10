import { saveNativeFile } from '@/lib/native'
export async function downloadBlob(blob, filename) {
  if (await saveNativeFile(blob, filename).catch(() => false)) return
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export const datedFilename = (base, extension = 'xlsx') =>
  `${base}_${new Date().toISOString().slice(0, 10)}.${extension}`
