import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useBusinessDay, useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { loanKeys } from '@/modules/loans/cache'
import { getLoanSummary } from '@/modules/loans/repositories'
import { readLoanSummary } from '@/modules/loans/local'
import { readSettings } from '@/modules/settings/local'

/** Cifras de la cartera de la ruta activa: del API con señal, del celular sin ella. */
export const useGetLoanSummary = () => {
  const today = useBusinessDay()
  const remote = useQuery({ queryKey: loanKeys.summary(), queryFn: getLoanSummary, enabled: isOnline })
  const local = useLocalQuery(async (db, args) => (args.offline ? readLoanSummary(db, { today: args.today, overdueAfter: (await readSettings(db)).overdue_after }) : null), () => ({ offline: !isOnline.value, today: today.value }))
  return {
    summary: computed(() => (isOnline.value ? remote.data.value : local.data.value)),
    isLoading: computed(() => (isOnline.value ? remote.isLoading.value : local.isLoading.value)),
  }
}
