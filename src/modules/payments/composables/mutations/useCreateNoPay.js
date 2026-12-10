import { useSaveMutation } from '@/composables/query'
import { useLocalSession } from '@/sync/composables'
import { createNoPay } from '@/modules/payments/commands'

/** "No pagó": guarda la visita en el celular (sube sola) y vuelve a la ruta del día. */
export const useCreateNoPay = () => {
  const { db, session } = useLocalSession()
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: (input) => createNoPay(db(), input, session()),
    redirectTo: { name: 'payments-day' },
  })
  return { saveNoPay: mutate, isPending, errors }
}
