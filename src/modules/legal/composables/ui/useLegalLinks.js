import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useReturnTo } from '@/composables/navigation'
import { LEGAL_DOCUMENTS } from '@/modules/legal/constants'

/** Enlaces a los documentos legales que recuerdan de qué pantalla salieron. Entre documentos conservan el origen. */
export const useLegalLinks = () => {
  const route = useRoute()
  const { from, withFrom } = useReturnTo()
  const links = computed(() => {
    const inLegal = Object.values(LEGAL_DOCUMENTS).some((document) => document.route === route.name)
    return Object.values(LEGAL_DOCUMENTS).map((document) => ({
      key: document.key,
      label: document.content.title,
      active: document.route === route.name,
      to: inLegal && !from.value ? { name: document.route } : withFrom({ name: document.route }, inLegal ? from.value : null),
    }))
  })
  const link = (key) => computed(() => links.value.find((item) => item.key === key).to)
  return { links, termsTo: link('terms'), privacyTo: link('privacy') }
}
