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
  const submit = (onValid) => {
    submitted.value = true
    if (validation.value.success) onValid(validation.value.data)
  }
  const reset = (next) => {
    values.value = next ?? initial()
    apiErrors.value = {}
    submitted.value = false
  }
  return { values, apiErrors, submitted, validation, fieldError, submit, reset }
}
