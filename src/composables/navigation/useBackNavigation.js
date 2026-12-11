import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { safeReturnPath } from '@/lib/utils'

/** Volver: a `?from=` si la pantalla se abrió desde otra (useReturnTo); si no, atrás en el historial o a `meta.back`. */
export const useBackNavigation = () => {
  const route = useRoute()
  const router = useRouter()
  const target = computed(() => safeReturnPath(route.query.from) ?? route.meta?.back ?? null)
  const goBack = () => {
    const from = safeReturnPath(route.query.from)
    if (from) router.push(from)
    else if (window.history.state?.back) router.back()
    else if (target.value) router.push(target.value)
  }
  return { canGoBack: computed(() => !!target.value), goBack }
}
