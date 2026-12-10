import { computed, onScopeDispose, toValue, watch } from 'vue'
import { useQueries } from '@tanstack/vue-query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { getPaymentMethodImage } from '@/modules/paymentMethods/repositories'

/**
 * Logos o QR como URLs locales (`blob:`) por id de medio, listas para un <img>. `methods` (ref o getter)
 * trae `id`, `has_{image}` y `{image}_uploaded_at`: la fecha va en la key para que al cambiar la imagen se baje la nueva.
 * @param {'logo'|'qr'} image
 */
export const useGetPaymentMethodImages = (methods, image) => {
  const withImage = computed(() => (toValue(methods) ?? []).filter((method) => method?.[`has_${image}`]))
  const results = useQueries({
    queries: computed(() => withImage.value.map((method) => ({
      queryKey: paymentMethodKeys.image(method.id, image, method[`${image}_uploaded_at`] ?? ''),
      queryFn: () => getPaymentMethodImage(method.id, image),
      staleTime: Infinity,
    }))),
  })

  const urls = new Map()
  const imageUrls = computed(() => {
    const next = {}
    withImage.value.forEach((method, index) => {
      const blob = results.value[index]?.data
      if (!(blob instanceof Blob)) return
      if (!urls.has(blob)) urls.set(blob, URL.createObjectURL(blob))
      next[method.id] = urls.get(blob)
    })
    return next
  })

  const revokeUnused = (used) => urls.forEach((url, blob) => {
    if (used.includes(url)) return
    URL.revokeObjectURL(url)
    urls.delete(blob)
  })
  watch(imageUrls, (value) => revokeUnused(Object.values(value)))
  onScopeDispose(() => revokeUnused([]))

  return { imageUrls }
}
