import { useDetailQuery } from '@/composables/query'
import { paymentMethodKeys } from '@/modules/paymentMethods/cache'
import { getPaymentMethodById } from '@/modules/paymentMethods/repositories'

export const useGetPaymentMethodById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: paymentMethodKeys.detail, queryFn: getPaymentMethodById, id })
  return { paymentMethod: data, isLoading }
}
