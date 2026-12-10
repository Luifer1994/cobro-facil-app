import { computed, toValue } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { getAllPaymentMethods } from '@/modules/paymentMethods/repositories'

/** Todos los medios del negocio (son pocos: sin paginar). El efectivo siempre viene primero. `params` puede ser ref o getter. */
export const useGetAllPaymentMethods = (params = {}) => {
  const query = useQuery({
    queryKey: computed(() => paymentMethodKeys.list(toValue(params))),
    queryFn: () => getAllPaymentMethods(toValue(params)),
  })
  return { methods: computed(() => query.data.value ?? []), isLoading: query.isLoading }
}
