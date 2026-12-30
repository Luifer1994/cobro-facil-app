import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentById, useGetPaymentDay } from '@/modules/payments/composables/queries'
import { useVoidPayment } from '@/modules/payments/composables/mutations'
import { country } from '@/lib/country'
import { documentLabel, money } from '@/lib/format'
import { parseDate } from '@/lib/loan'
import { validatePermissions } from '@/plugins/permissions'
import { useReturnTo } from '@/composables/navigation'

const stamp = (iso) => new Date(iso).toLocaleString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' })
const nextLabel = (key) => parseDate(key).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')

/** Recibo del pago: para mostrar, mandar por WhatsApp o anular (con motivo). "Siguiente cliente" va al próximo pendiente. */
export const usePaymentReceipt = () => {
  const { from } = useReturnTo()
  const route = useRoute()
  const id = computed(() => String(route.params.id))
  const { payment, isLoading } = useGetPaymentById(id)
  const canCollect = validatePermissions('payments-create')
  const { day } = canCollect ? useGetPaymentDay(null) : { day: ref(null) }
  const { voidPayment, isPending: voiding, errors: voidErrors } = useVoidPayment()

  const voidOpen = ref(false)
  const voidReason = ref('')

  const receipt = computed(() => {
    const value = payment.value
    if (!value) return null
    return {
      business: value.business?.name ?? '',
      document: documentLabel(value.business?.document_type ?? country().business[0].type, value.business?.document_number),
      number: value.receipt,
      date: stamp(value.recorded_at),
      client: value.client?.name ?? '',
      loanId: value.loan?.code,
      lines: (value.group_allocations ?? value.allocations ?? []).map((part) => ({ label: `Cuota ${part.number}${part.late ? ' (atrasada)' : ''}`, value: part.amount })),
      total: value.group_total ?? value.amount,
      // Con varios medios: "Efectivo $ 30.000 · Nequi $ 20.000".
      method: value.group ? value.group.map((part) => `${part.method} ${money(part.amount)}`).join(' · ') : value.method?.name ?? '',
      saldo: value.balance,
      paid: value.paid_installments,
      count: value.loan?.installments_count,
      next: value.next_due_date ? nextLabel(value.next_due_date) : '',
      collector: value.collected_by ?? '',
    }
  })

  const nextClient = computed(() => (day.value?.pending ?? []).find((item) => item.loan_id !== payment.value?.loan?.id) ?? null)

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !payment.value),
    payment,
    receipt,
    voided: computed(() => payment.value?.status === 'voided'),
    // Guardado en el celular y todavía sin subir (o rechazado por el servidor): el recibo lo dice.
    syncNote: computed(() => {
      if (payment.value?._sync === 'pending') return { tone: 'warning', title: 'Guardado en el celular', text: 'Sube solo apenas haya señal. El número del recibo es provisional.' }
      if (payment.value?._sync === 'review') return { tone: 'danger', title: 'El servidor no lo aceptó', text: payment.value._error ?? 'Revísalo en Sincronización.' }
      return null
    }),
    voidedNote: computed(() => (payment.value?.status === 'voided' ? `Anulado por ${payment.value.voided_by ?? '—'}: "${payment.value.void_reason}"` : '')),
    title: computed(() => (payment.value?.status === 'voided' ? 'Pago anulado' : 'Pago registrado')),
    subtitle: computed(() => (payment.value ? `${money(payment.value.group_total ?? payment.value.amount)} · ${payment.value.group ? `${payment.value.group.length} medios` : payment.value.method?.name ?? ''}${payment.value.next_due_date ? ` · próxima cuota ${nextLabel(payment.value.next_due_date)}` : ''}` : '')),
    whatsapp: computed(() => {
      const value = payment.value
      if (!value?.client?.phone) return null
      const lines = [
        `*${value.business?.name ?? 'Recibo de pago'}*`,
        `Recibo ${value.receipt} · ${stamp(value.recorded_at)}`,
        `Pagó ${money(value.group_total ?? value.amount)} (${value.group ? value.group.map((part) => `${part.method} ${money(part.amount)}`).join(' + ') : value.method?.name ?? ''}) al crédito ${value.loan?.code}.`,
        `Saldo: ${money(value.balance)} · cuotas pagadas ${value.paid_installments} de ${value.loan?.installments_count}.`,
        value.next_due_date ? `Próxima cuota: ${nextLabel(value.next_due_date)}.` : '¡Crédito pagado!',
        '¡Gracias por su pago!',
      ]
      return { phone: value.client.phone, message: lines.join('\n') }
    }),
    // Desde la ruta en el mapa: "Seguir en la ruta" (el mapa ya trae la siguiente más cercana). Si no, el siguiente de
    // Cobrar hoy o volver a donde estaba.
    nextTo: computed(() => {
      if (from.value?.startsWith('/collect/map')) return from.value
      if (nextClient.value) return { name: 'payments-collect', params: { loanId: nextClient.value.loan_id }, query: { from: from.value ?? '/collect' } }
      return from.value ?? (canCollect ? { name: 'payments-day' } : null)
    }),
    nextLabel: computed(() => {
      if (from.value?.startsWith('/collect/map')) return 'Seguir en la ruta'
      if (nextClient.value) return `Siguiente: ${nextClient.value.client.name.split(' ').slice(0, 2).join(' ')}`
      return from.value && !from.value.startsWith('/collect') ? 'Volver' : 'Volver a Cobrar hoy'
    }),
    loanTo: computed(() => (payment.value?.loan && validatePermissions('loans-show') ? { name: 'loans-show', params: { id: payment.value.loan.id } } : null)),
    canVoid: computed(() => payment.value?.status === 'valid' && !payment.value?._sync && validatePermissions('payments-void')),
    voidOpen,
    voidReason,
    voidError: computed(() => (voidErrors.value?.reason ? [].concat(voidErrors.value.reason)[0] : '')),
    openVoid: () => { voidOpen.value = true },
    closeVoid: () => { voidOpen.value = false },
    submitVoid: () => voidPayment({ id: id.value, reason: voidReason.value }, { onSuccess: () => { voidOpen.value = false; voidReason.value = '' } }),
    voiding,
  }
}
