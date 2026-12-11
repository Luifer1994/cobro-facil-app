import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useGetLoanById } from '@/modules/loans/composables/queries'
import { useApproveLoan, useRejectLoan } from '@/modules/loans/composables/mutations'
import { LOAN_FREQUENCY_PLURAL, WEEKDAY_NAMES } from '@/modules/loans/constants'
import { useGetPaymentsByLoan } from '@/modules/payments/composables/queries'
import { useAuthStore } from '@/modules/auth/store'
import { INSTALLMENT_STATES } from '@/modules/loans/constants'
import { useConfirmDialog, useNotify } from '@/composables/feedback'
import { money, shortDate, time, whatsappHref } from '@/lib/format'
import { dateKey, parseDate } from '@/lib/loan'
import { validatePermissions } from '@/plugins/permissions'
import { isOnline } from '@/sync/network'

const dateLabel = (key) => parseDate(key).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')

const installmentState = (row, today) => {
  if (row.pagado >= row.valor) return 'paid'
  if (row.fecha < today) return 'late'
  if (row.fecha === today) return 'today'
  return row.pagado > 0 ? 'partial' : 'pending'
}

/**
 * Detalle del crédito (docs/design-system: credito-detalle): saldo, cuotas (toca una para ver sus pagos), el plan de
 * pagos con lo pagado y lo que falta de cada cuota, condiciones, historia con los pagos (y su foto) y acciones: cobrar,
 * renovar, aprobar o rechazar, y "Más" (mandarle al cliente su estado de cuenta por WhatsApp o copiarlo).
 */
export const useLoanDetail = () => {
  const route = useRoute()
  const id = computed(() => String(route.params.id))
  const { loan, isLoading } = useGetLoanById(id)
  const { approve, isPending: approving } = useApproveLoan()
  const { reject, isPending: rejecting, errors: rejectErrors } = useRejectLoan()
  const { confirm } = useConfirmDialog()
  const notify = useNotify()
  const auth = useAuthStore()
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
      : {
          title: `Pagó ${money(payment.amount)}${payment.allocations?.length ? ` · cuota ${payment.allocations.map((part) => `#${part.number}`).join(', ')}` : ''}`,
          meta: `${shortDate(payment.recorded_at)} ${time(payment.recorded_at)} · ${payment.method?.name ?? ''}${payment.receipt ? ` · ${payment.receipt}` : ''}${payment.collected_by ? ` · ${payment.collected_by}` : ''}`,
          state: 'done',
          image: payment.evidence_url ?? null,
          to: payment.receipt ? { name: 'payments-receipt', params: { id: payment.id } } : null,
          toLabel: 'Ver recibo',
        }))
    if (value.status === 'paid') items.push({ title: 'Crédito pagado', state: 'current', icon: 'icon-[solar--check-circle-linear]' })
    if (value.status === 'active' && !payments.value.length) items.push({ title: 'Aún no ha pagado', meta: 'Los pagos aparecen aquí apenas se cobren', state: 'pending' })
    return items
  })

  // El plan de pagos: cada cuota con lo pagado, lo que falta y cómo va.
  const plan = computed(() => installments.value.map((row) => {
    const state = installmentState(row, today)
    return {
      n: row.n,
      date: dateLabel(row.fecha),
      amount: money(row.valor),
      paid: row.pagado ? money(row.pagado) : '—',
      missing: row.valor - row.pagado > 0 ? money(row.valor - row.pagado) : '—',
      state: INSTALLMENT_STATES[state],
      current: row.fecha === today,
    }
  }))
  const planSummary = computed(() => {
    const rows = installments.value.map((row) => installmentState(row, today))
    const count = (key) => rows.filter((state) => state === key).length
    return [
      { label: 'Pagadas', value: count('paid'), tone: 'success' },
      { label: 'Vencidas', value: count('late'), tone: count('late') ? 'danger' : 'neutral' },
      { label: 'Por pagar', value: count('today') + count('partial') + count('pending'), tone: 'neutral' },
    ]
  })

  // Toca una cuota: cuánto era, cuánto pagó, cuándo y con qué pagos.
  const selectedNumber = ref(null)
  const selectedInstallment = computed(() => {
    const row = installments.value.find((item) => item.n === selectedNumber.value)
    if (!row) return null
    const state = INSTALLMENT_STATES[installmentState(row, today)]
    return {
      title: `Cuota ${row.n} de ${installments.value.length}`,
      subtitle: `Tocaba el ${dateLabel(row.fecha)}`,
      state,
      figures: [
        { label: 'Valor', value: money(row.valor) },
        { label: 'Pagado', value: money(row.pagado) },
        { label: 'Falta', value: money(Math.max(0, row.valor - row.pagado)) },
      ],
      payments: payments.value
        .filter((payment) => payment.status !== 'voided' && payment.allocations?.some((part) => part.number === row.n))
        .map((payment) => ({
          id: payment.id,
          amount: money(payment.allocations.find((part) => part.number === row.n).amount),
          meta: `${shortDate(payment.recorded_at)} ${time(payment.recorded_at)} · ${payment.method?.name ?? ''}${payment.collected_by ? ` · ${payment.collected_by}` : ''}`,
          to: payment.receipt ? { name: 'payments-receipt', params: { id: payment.id } } : null,
        })),
    }
  })

  // Estado de cuenta para mandarle al cliente (WhatsApp) o copiar.
  const statement = computed(() => {
    const value = loan.value
    if (!value) return ''
    const next = installments.value.find((row) => row.pagado < row.valor)
    const firstName = (value.client?.name ?? '').split(' ')[0]
    return [
      `Hola ${firstName}, este es el estado de su crédito ${value.code}:`,
      `• Prestado: ${money(value.amount)} · Total a pagar: ${money(value.total)}`,
      `• Pagado: ${money(value.paid)} (${value.paid_installments ?? 0} de ${value.installments_count} cuotas)`,
      `• Saldo: ${money(value.balance)}`,
      value.overdue ? `• Vencido: ${money(value.overdue)}` : null,
      next ? `• Próxima cuota: ${dateLabel(next.fecha)} por ${money(next.valor - next.pagado)}` : null,
      auth.tenant?.name ? `\n${auth.tenant.name}` : null,
    ].filter(Boolean).join('\n')
  })
  const phone = computed(() => loan.value?.client?.phone ?? null)
  const sendStatement = () => window.open(whatsappHref(phone.value, statement.value), '_blank', 'noopener')
  const copyStatement = async () => {
    try {
      await navigator.clipboard.writeText(statement.value)
      notify.success('Estado de cuenta copiado', 'Pégalo en el chat del cliente.')
    } catch {
      notify.error('No se pudo copiar', 'Mándalo por WhatsApp desde Más.')
    }
  }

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
    plan,
    planSummary,
    selectedNumber,
    selectedInstallment,
    selectInstallment: (row) => { selectedNumber.value = selectedNumber.value === row.n ? null : row.n },
    closeInstallment: () => { selectedNumber.value = null },
    statementTo: computed(() => (phone.value && loan.value && ['active', 'paid'].includes(loan.value.status) ? whatsappHref(phone.value, statement.value) : null)),
    moreActions: computed(() => (loan.value && ['active', 'paid', 'renewed'].includes(loan.value.status) ? [
      phone.value && { label: 'Enviar estado de cuenta', icon: 'icon-[solar--chat-round-money-linear]', command: sendStatement },
      { label: 'Copiar estado de cuenta', icon: 'icon-[solar--copy-linear]', command: copyStatement },
    ].filter(Boolean) : [])),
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
