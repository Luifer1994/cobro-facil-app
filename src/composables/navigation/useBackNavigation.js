import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useBackNavigation = () => {
  const route = useRoute()
  const router = useRouter()
  const target = computed(() => route.meta?.back ?? null)
  const goBack = () => {
    if (window.history.state?.back) router.back()
    else if (target.value) router.push(target.value)
  }
  return { canGoBack: computed(() => !!target.value), goBack }
}
