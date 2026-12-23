import { LEGAL_DOCUMENTS } from '@/modules/legal/constants'

/** Una ruta pública por documento, para que la URL que se pega en las tiendas sea estable. Se abren con o sin sesión. */
export default Object.values(LEGAL_DOCUMENTS).map((document) => ({
  path: document.path,
  name: document.route,
  component: () => import('@/modules/legal/views/LegalView.vue'),
  props: { document: document.key },
  meta: { title: document.content.title },
}))
