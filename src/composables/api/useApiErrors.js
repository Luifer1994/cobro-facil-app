import { useNotify } from '@/composables/feedback'

export const extractValidationErrors = (error) =>
  error?.response?.status === 422 ? (error.response.data?.data ?? null) : null

export const extractApiMessage = (error) => error?.response?.data?.message ?? null

export const useApiErrors = (errors) => {
  const notify = useNotify()
  const handleApiError = (error) => {
    // Lo rechazó el celular antes de guardar (CommandError): no es un problema de red.
    if (error?.local) {
      if (error.fields && errors) errors.value = error.fields
      return notify.error(error.message)
    }
    const validation = extractValidationErrors(error)
    if (validation && errors) errors.value = validation
    if (validation) return notify.error('Revisa los campos', extractApiMessage(error) ?? undefined)
    if (!error?.response) {
      return navigator.onLine
        ? notify.error('No pudimos conectar', 'Intenta de nuevo en unos segundos.')
        : notify.error('Sin conexión a internet', 'Revisa tu red e intenta de nuevo.')
    }
    notify.error(extractApiMessage(error) ?? 'Algo salió mal')
  }
  return { handleApiError }
}
