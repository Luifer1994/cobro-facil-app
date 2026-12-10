import { computed, onScopeDispose, toValue, watch } from 'vue'
import { useQueries } from '@tanstack/vue-query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { getPaymentMethodQr } from '@/modules/paymentMethods/repositories'

/**
 * Imágenes de QR como URLs locales (`blob:`) por id de medio, listas para un <img>. `methods` (ref o getter)
 * trae `id`, `has_qr` y `qr_uploaded_at`: la fecha va en la key para que al cambiar el QR se baje el nuevo.
 */
export const useGetPaymentMethodQrs = (methods) => {
  const withQr = computed(() => (toValue(methods) ?? []).filter((method) => method?.has_qr))
  const results = useQueries({
    queries: computed(() => withQr.value.map((method) => ({
      queryKey: paymentMethodKeys.qr(method.id, method.qr_uploaded_at ?? ''),
      queryFn: () => getPaymentMethodQr(method.id),
      staleTime: Infinity,
    }))),
  })

  const urls = new Map()
  const qrUrls = computed(() => {
    const next = {}
    withQr.value.forEach((method, index) => {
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
  watch(qrUrls, (value) => revokeUnused(Object.values(value)))
  onScopeDispose(() => revokeUnused([]))

  return { qrUrls }
}
