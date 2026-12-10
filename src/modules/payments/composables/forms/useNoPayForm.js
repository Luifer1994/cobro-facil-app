import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentContext } from '@/modules/payments/composables/queries'
import { useCreateNoPay } from '@/modules/payments/composables/mutations'
import { useCurrentPosition } from '@/composables/device'
import { money } from '@/lib/format'

/** "No pagó" desde la pantalla de cobrar: motivo, nota y cuánto se le cobra en la próxima visita. */
export const useNoPayForm = () => {
  const route = useRoute()
  const loanId = computed(() => String(route.params.loanId))
  const { context } = useGetPaymentContext(loanId)
  const { saveNoPay, isPending, errors } = useCreateNoPay()
  const { position, denied, locate } = useCurrentPosition({ immediate: false })
  const visitId = crypto.randomUUID()

  const open = ref(false)
  const reason = ref('')
  const note = ref('')

  return {
    noPayOpen: open,
    openNoPay: () => {
      open.value = true
      locate()
    },
    closeNoPay: () => { open.value = false },
    reasonOptions: computed(() => context.value?.no_pay_reasons ?? []),
    reason,
    noPayNote: note,
    nextVisitLabel: computed(() => {
      const loan = context.value?.loan
      if (!loan) return ''
      const owed = Math.min(loan.to_collect_today + loan.installment_amount, loan.balance)
      const count = loan.overdue_count + (loan.due_today > 0 ? 1 : 0) + 1
      return `En la próxima visita se le cobran ${money(owed)} (${count} ${count === 1 ? 'cuota' : 'cuotas'}).`
    }),
    noPayError: computed(() => [errors.value?.reason, errors.value?.note].flat().filter(Boolean)[0] ?? ''),
    canSaveNoPay: computed(() => !!reason.value && (reason.value !== 'other' || note.value.trim().length > 0)),
    savingNoPay: isPending,
    saveNoPay: () => saveNoPay({
      id: visitId,
      loan_id: loanId.value,
      reason: reason.value,
      note: note.value.trim() || null,
      ...(position.value && !denied.value ? { latitude: position.value.lat, longitude: position.value.lng } : {}),
    }),
  }
}
