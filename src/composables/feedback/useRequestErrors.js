import { onScopeDispose } from 'vue'
import { useNotify } from '@/components/ui/global'

/** Muestra como aviso los errores de consultas al API (los manda lib/http/requestErrors). Lo monta el layout. */
export const useRequestErrors = () => {
  const notify = useNotify()
  const show = (event) => notify.error(event.detail.title, event.detail.detail)
  window.addEventListener('app:request-error', show)
  onScopeDispose(() => window.removeEventListener('app:request-error', show))
}
