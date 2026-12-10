import { useOfflineDetailQuery } from '@/composables/query'
import { loanKeys } from '@/modules/loans/cache'
import { getLoanById } from '@/modules/loans/repositories'
import { readLoan } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'
import { dateKey } from '@/lib/loan'

/** Un crédito con sus cuotas: del celular (al día de hoy, con los pagos que aún no suben); si no está, del API. */
export const useGetLoanById = (id) => {
  const { data, isLoading } = useOfflineDetailQuery({
    queryKey: loanKeys.detail,
    queryFn: getLoanById,
    localQuery: async (db, loanId) => readLoan(db, loanId, { today: dateKey(new Date()), overdueAfter: (await readSettings(db)).overdue_after }),
    id,
  })
  return { loan: data, isLoading }
}
