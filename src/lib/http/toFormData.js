/** Booleans como 1/0: la regla boolean de Laravel no acepta "true"/"false". */
export function toFormData(input, form = new FormData(), parentKey = null) {
  Object.entries(input ?? {}).forEach(([key, value]) => {
    const formKey = parentKey ? `${parentKey}[${key}]` : key
    if (value === null || value === undefined) return
    if (value instanceof File || value instanceof Blob) return form.append(formKey, value)
    if (typeof value === 'boolean') return form.append(formKey, value ? '1' : '0')
    if (Array.isArray(value)) return value.forEach((item, index) => toFormData({ [index]: item }, form, formKey))
    if (typeof value === 'object' && !(value instanceof Date)) return toFormData(value, form, formKey)
    form.append(formKey, value instanceof Date ? value.toISOString() : value)
  })
  return form
}
