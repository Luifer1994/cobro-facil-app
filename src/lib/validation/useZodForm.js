import { computed, ref, toValue } from 'vue'
import { zodErrorMap } from '@/lib/validation/zodErrors'

export const useZodForm = (schema, initialValues) => {
  const initial = () => (typeof initialValues === 'function' ? initialValues() : { ...initialValues })
  const values = ref(initial())
  const apiErrors = ref({})
  const submitted = ref(false)
  const validation = computed(() => toValue(schema).safeParse(values.value))
  const fieldError = (path) => {
    const fromApi = apiErrors.value?.[path]
    if (fromApi) return Array.isArray(fromApi) ? fromApi[0] : String(fromApi)
    if (!submitted.value || validation.value.success) return null
    return zodErrorMap(validation.value.error)[path] ?? null
  }
  /** El primer error de una lista (`charges` → charges.0.name, charges.1.value…). */
  const groupError = (prefix) => {
    const inGroup = ([key]) => key === prefix || key.startsWith(`${prefix}.`)
    const fromApi = Object.entries(apiErrors.value ?? {}).find(inGroup)?.[1]
    if (fromApi) return Array.isArray(fromApi) ? fromApi[0] : String(fromApi)
    if (!submitted.value || validation.value.success) return null
    return Object.entries(zodErrorMap(validation.value.error)).find(inGroup)?.[1] ?? null
  }
  const submit = (onValid) => {
    submitted.value = true
    if (validation.value.success) onValid(validation.value.data)
  }
  const reset = (next) => {
    values.value = next ?? initial()
    apiErrors.value = {}
    submitted.value = false
  }
  return { values, apiErrors, submitted, validation, fieldError, groupError, submit, reset }
}
