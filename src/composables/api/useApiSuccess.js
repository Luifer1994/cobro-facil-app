import { useNotify } from '@/composables/feedback'

export const useApiSuccess = () => {
  const notify = useNotify()
  const handleApiSuccess = (response, fallback = 'Listo') => {
    const message = typeof response === 'string' ? response : response?.message
    notify.success(message ?? fallback)
  }
  return { handleApiSuccess }
}
