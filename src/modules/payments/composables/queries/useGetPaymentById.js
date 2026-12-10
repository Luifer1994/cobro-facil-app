import { useDetailQuery } from '@/composables/query'
import { paymentKeys } from '@/modules/payments/cache'
import { getPaymentById } from '@/modules/payments/repositories'

export const useGetPaymentById = (id) => {
  const { data, isLoading } = useDetailQuery({ queryKey: paymentKeys.detail, queryFn: getPaymentById, id })
  return { payment: data, isLoading }
}
