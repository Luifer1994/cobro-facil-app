const previews = new WeakMap()
export const filePreviewUrl = (file) => {
  if (!(file instanceof File)) return null
  if (!previews.has(file)) previews.set(file, URL.createObjectURL(file))
  return previews.get(file)
}
