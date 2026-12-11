import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useGetLoanById } from '@/modules/loans/composables/queries'
import { useApproveLoan, useRejectLoan } from '@/modules/loans/composables/mutations'
import { LOAN_FREQUENCY_PLURAL, WEEKDAY_NAMES } from '@/modules/loans/constants'
import { useGetPaymentsByLoan } from '@/modules/payments/composables/queries'
import { useConfirmDialog } from '@/composables/feedback'
import { money, shortDate } from '@/lib/format'
import { dateKey, parseDate } from '@/lib/loan'
import { validatePermissions } from '@/plugins/permissions'
import { isOnline } from '@/sync/network'

const dateLabel = (key) => parseDate(key).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')

/** Detalle del crédito: saldo, cuotas, condiciones, historia con los pagos y acciones (cobrar, aprobar, rechazar, renovar). */
export const useLoanDetail = () => {
  const route = useRoute()
  const id = computed(() => String(route.params.id))
  const { loan, isLoading } = useGetLoanById(id)
  const { approve, isPending: approving } = useApproveLoan()
  const { reject, isPending: rejecting, errors: rejectErrors } = useRejectLoan()
  const { confirm } = useConfirmDialog()
  const { payments } = useGetPaymentsByLoan(id, { enabled: validatePermissions(['payments-list', 'loans-show']) })

  const today = dateKey(new Date())
  const installments = computed(() => (loan.value?.installments ?? []).map((row) => ({ n: row.number, fecha: row.due_date, valor: row.amount, pagado: row.paid })))

  const conditions = computed(() => {
    const value = loan.value
    if (!value) return []
    const plural = (LOAN_FREQUENCY_PLURAL[value.frequency] ?? '').replace('{n}', value.every_days ?? 2)
    const offDays = value.off_days.map((day) => WEEKDAY_NAMES[day])
    const noCollect = [...offDays, value.skip_holidays && 'festivos'].filter(Boolean)
    return [
      { label: 'Prestado', value: money(value.amount) },
      { label: 'Interés', value: `${value.interest_rate} % fijo · ${money(value.interest)}` },
      { label: 'Total a pagar', value: money(value.total) },
      { label: 'Cuotas', value: `${value.installments_count} ${plural} de ${money(value.installment_amount)}` },
      { label: 'Días sin cobro', value: noCollect.length ? noCollect.join(', ').replace(/, ([^,]*)$/, ' y $1') : 'Ninguno' },
      ...(value.renewal_balance ? [{ label: 'Saldo descontado', value: money(value.renewal_balance) }] : []),
      { label: 'Cargos', value: value.charges?.length ? value.charges.map((charge) => `${charge.name} ${money(charge.amount)}`).join(' · ') : 'Sin cargos' },
      { label: 'Le entregó', value: [money(value.delivered_amount), value.disbursements?.map((part) => `${part.method} ${money(part.amount)}`).join(' + ')].filter(Boolean).join(' · ') },
      { label: 'Lo entregó', value: value.created_by || '—' },
      { label: 'Ruta', value: value.route?.name ?? '—' },
    ]
  })

  const timeline = computed(() => {
    const value = loan.value
    if (!value) return []
    const items = [{ title: value.status === 'pending' ? 'Pedido' : 'Crédito entregado', meta: `${shortDate(value.created_at)} · ${money(value.delivered_amount)}${value.created_by ? ` · ${value.created_by}` : ''}`, state: 'done' }]
    if (value.reviewed_at && value.status !== 'rejected') items.push({ title: 'Aprobado', meta: `${shortDate(value.reviewed_at)} · ${value.reviewed_by ?? ''}`, state: 'done' })
    if (value.status === 'rejected') items.push({ title: 'Rechazado', meta: `${value.reviewed_by ?? ''} · "${value.rejection_reason}"`, state: 'current', icon: 'icon-[solar--close-circle-linear]' })
    if (value.status === 'pending') items.push({ title: 'Esperando aprobación', meta: 'Pasa el tope por préstamo de quien lo pidió', state: 'current', icon: 'icon-[solar--hourglass-linear]' })
    if (value.status === 'renewed' && value.renewal) items.push({ title: `Renovado con ${value.renewal.code}`, state: 'current', icon: 'icon-[solar--refresh-linear]' })
    ;[...payments.value].reverse().forEach((payment) => items.push(payment.status === 'voided'
      ? { title: `Pago anulado · ${money(payment.amount)}`, meta: `${shortDate(payment.recorded_at)} · ${payment.receipt} · "${payment.void_reason}"`, state: 'done', icon: 'icon-[solar--close-circle-linear]' }
      : { title: `Pagó ${money(payment.amount)}`, meta: `${shortDate(payment.recorded_at)} · ${payment.method?.name ?? ''} · ${payment.receipt}${payment.collected_by ? ` · ${payment.collected_by}` : ''}`, state: 'done' }))
    if (value.status === 'paid') items.push({ title: 'Crédito pagado', state: 'current', icon: 'icon-[solar--check-circle-linear]' })
    if (value.status === 'active' && !payments.value.length) items.push({ title: 'Aún no ha pagado', meta: 'Los pagos aparecen aquí apenas se cobren', state: 'pending' })
    return items
  })

  const rejectOpen = ref(false)
  const rejectReason = ref('')
  const approveLoan = async () => {
    const ok = await confirm({
      header: `¿Aprobar ${loan.value.code}?`,
      message: `${loan.value.client?.name} recibe ${money(loan.value.delivered_amount)}. Las cuotas se arman desde hoy.`,
      acceptLabel: 'Aprobar',
    })
    if (ok) approve(loan.value.id)
  }
  const submitReject = () => {
    reject({ id: loan.value.id, reason: rejectReason.value }, { onSuccess: () => { rejectOpen.value = false; rejectReason.value = '' } })
  }

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !loan.value),
    loan,
    eyebrow: computed(() => (loan.value ? `${loan.value.code} · ${loan.value.status === 'pending' ? 'pedido' : 'desembolsado'} el ${dateLabel(loan.value.start_date)}` : '')),
    hero: computed(() => {
      const value = loan.value
      if (!value) return null
      return {
        balance: value.balance,
        note: `de ${money(value.total)} · ya pagó ${money(value.paid)}`,
        progress: value.total ? Math.round((value.paid / value.total) * 100) : 0,
        split: [
          { label: 'Cuota', value: value.installment_amount },
          { label: 'Hoy debe', value: value.to_collect_today },
          { label: 'Vencido', value: value.overdue },
        ],
        endLabel: `Termina el ${dateLabel(value.end_date)}`,
      }
    }),
    installments,
    today,
    conditions,
    timeline,
    clientTo: computed(() => (loan.value?.client && validatePermissions('clients-show') ? { name: 'clients-show', params: { id: loan.value.client.id } } : null)),
    renewedFromTo: computed(() => (loan.value?.renewed_from ? { name: 'loans-show', params: { id: loan.value.renewed_from.id } } : null)),
    renewalTo: computed(() => (loan.value?.renewal ? { name: 'loans-show', params: { id: loan.value.renewal.id } } : null)),
    canRenew: computed(() => loan.value?.status === 'active' && !loan.value?.renewal && validatePermissions('loans-renew')),
    renewTo: computed(() => ({ name: 'loans-renew', params: { id: id.value }, query: { from: `/loans/${id.value}` } })),
    canCollect: computed(() => loan.value?.status === 'active' && validatePermissions('payments-create')),
    collectTo: computed(() => ({ name: 'payments-collect', params: { loanId: id.value }, query: { from: `/loans/${id.value}` } })),
    canReview: computed(() => loan.value?.status === 'pending' && validatePermissions('loans-approve')),
    // Aprobar y rechazar deciden sobre plata con el estado más fresco del servidor: solo con señal.
    reviewOffline: computed(() => !isOnline.value),
    // Hecho sin señal: aún no tiene número y sube solo.
    syncNote: computed(() => (loan.value?._sync === 'pending' ? 'Guardado en el celular: sube solo y el número CR-… llega al sincronizar.' : loan.value?._sync === 'review' ? `El servidor no lo aceptó: ${loan.value._error ?? 'revísalo en Sincronización.'}` : '')),
    approveLoan,
    approving,
    rejectOpen,
    rejectReason,
    rejectError: computed(() => (rejectErrors.value?.reason ? [].concat(rejectErrors.value.reason)[0] : '')),
    openReject: () => { rejectOpen.value = true },
    closeReject: () => { rejectOpen.value = false },
    submitReject,
    rejecting,
  }
}
