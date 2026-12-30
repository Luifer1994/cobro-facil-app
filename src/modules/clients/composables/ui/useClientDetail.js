import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/modules/auth/store'
import { useGetClientById, useGetClientPayHistory } from '@/modules/clients/composables/queries'
import { useGetLoansByClient } from '@/modules/loans/composables/queries'
import { CLIENT_PHOTOS, clientPhotoTitle, CLIENT_STATUS, PAY_SCORES, WEEKDAY_INITIALS } from '@/modules/clients/constants'
import { capitalize, documentName } from '@/lib/country'
import { documentNumber, personDocument, money, phone, relative } from '@/lib/format'
import { dateKey, parseDate } from '@/lib/loan'
import { validatePermissions } from '@/plugins/permissions'
import { isOnline } from '@/sync/network'

const since = (iso) => {
  if (!iso) return ''
  const label = new Date(iso).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }).replace(' de ', ' ')
  return `Cliente desde ${label}`
}
const dayLabel = (key) => (key ? parseDate(key).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : '')
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`

/**
 * Ficha del cliente (docs/design-system: cliente-detalle): quién es y su estado; su crédito activo (en cada ruta) con
 * saldo, lo de hoy, las cuotas y las acciones (cobrar, ver, renovar); "Cómo paga" (puntaje A–D, % a tiempo, atrasos y
 * el calendario de las últimas semanas, del API); los créditos anteriores; la casa en el mapa con "Cómo llegar"; datos y
 * fotos. Los créditos salen del celular (sin señal, los de la ruta) y con señal se suman los de sus otras rutas.
 */
export const useClientDetail = () => {
  const route = useRoute()
  const auth = useAuthStore()
  const id = computed(() => String(route.params.id))
  const { client, isLoading } = useGetClientById(id)
  const { loans } = useGetLoansByClient(id)
  const { payHistory, isLoading: loadingHistory } = useGetClientPayHistory(id, { enabled: validatePermissions('clients-show') })
  const today = dateKey(new Date())
  const canShowLoan = validatePermissions('loans-show')
  const loanTo = (loan) => (canShowLoan ? { name: 'loans-show', params: { id: loan.id } } : null)
  const from = computed(() => `/clients/${id.value}`)

  const data = computed(() => {
    const value = client.value
    if (!value) return []
    return [
      { label: capitalize(documentName()), value: documentNumber(value.document_number) },
      { label: 'Celular', value: value.phone ? phone(value.phone) : 'Sin celular' },
      { label: 'Dirección', value: value.address || 'Sin dirección' },
      { label: 'Barrio', value: value.neighborhood || '—' },
      { label: 'Negocio u oficio', value: value.occupation || '—' },
      { label: 'Referencia', value: value.reference_name ? [value.reference_name, value.reference_phone && phone(value.reference_phone)].filter(Boolean).join(' · ') : '—' },
      { label: 'Registrado por', value: value.created_by || '—' },
    ]
  })

  // Activos primero (uno por ruta); luego los demás, del más nuevo al más viejo.
  const activeLoans = computed(() => loans.value.filter((loan) => loan.status === 'active').map((loan) => {
    const installments = (loan.installments ?? []).map((row) => ({ n: row.number, fecha: row.due_date, valor: row.amount, pagado: row.paid }))
    const paidCount = loan.paid_installments ?? installments.filter((row) => row.pagado >= row.valor).length
    // Cobrar va por la ruta en la que se trabaja (el celular tiene sus créditos): de otra ruta, solo se ve.
    const inActiveRoute = !loan.route?.id || loan.route.id === auth.activeRouteId
    return {
      id: loan.id,
      code: loan.code,
      state: loan.state,
      routeName: loan.route?.name ?? '',
      balance: money(loan.balance),
      total: money(loan.total),
      figures: [
        // Lo vencido se acumula con la cuota de hoy.
        { label: 'Hoy debe', value: money(loan.to_collect_today ?? 0), tone: loan.to_collect_today ? 'text-foreground' : 'text-muted-foreground', hint: loan.overdue_count ? `${plural(loan.overdue_count, 'vencida', 'vencidas')}${loan.due_today ? ' + la de hoy' : ''}` : loan.due_today ? 'la cuota de hoy' : 'hoy no toca' },
        { label: 'Vencido', value: money(loan.overdue ?? 0), tone: loan.overdue ? 'text-danger' : 'text-muted-foreground' },
        { label: 'Cuotas', value: `${paidCount} de ${loan.installments_count}`, tone: 'text-foreground' },
      ],
      progress: loan.total ? Math.round(((loan.paid ?? 0) / loan.total) * 100) : 0,
      terms: `${money(loan.amount)} prestados · cuota de ${money(loan.installment_amount)} · termina el ${dayLabel(loan.end_date)}`,
      installments,
      to: loanTo(loan),
      collectTo: validatePermissions('payments-create') && inActiveRoute ? { name: 'payments-collect', params: { loanId: loan.id }, query: { from: from.value } } : null,
      renewTo: validatePermissions('loans-renew') && !loan.renewal && !loan._sync ? { name: 'loans-renew', params: { id: loan.id }, query: { from: from.value } } : null,
    }
  }))

  // Créditos anteriores con cómo se pagaron (del API: "pagado sin atrasos", "2 días de atraso", "renovado con saldo de…").
  // Sin señal, lo que hay en el celular.
  const rangeLabel = (from, to) => [from, to].filter(Boolean).map((key) => parseDate(key).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '')).join(' – ')
  const pastLoans = computed(() => {
    const history = new Map((payHistory.value?.history ?? []).map((row) => [row.id, row]))
    return loans.value.filter((loan) => loan.status !== 'active').map((loan) => {
      const row = history.get(loan.id)
      const how = row
        ? loan.status === 'paid'
          ? (row.late || row.max_days_late ? `${plural(row.max_days_late, 'día', 'días')} de atraso` : 'pagado sin atrasos')
          : loan.status === 'renewed' && row.renewed_with
            ? `renovado con saldo de ${money(row.renewed_with.balance)}`
            : null
        : loan.status === 'renewed' && loan.renewal ? `renovado con ${loan.renewal.code}` : null
      return {
        id: loan.id,
        state: loan.state,
        title: `${loan.code} · ${money(loan.amount)}`,
        detail: [rangeLabel(loan.start_date, row?.closed_on ?? loan.end_date), `${loan.installments_count} cuotas`, loan.route?.name, how].filter(Boolean).join(' · '),
        late: !!row && (row.max_days_late > 3),
        to: loanTo(loan),
      }
    })
  })

  const behavior = computed(() => {
    const value = payHistory.value
    // Sin señal: el puntaje guardado en el cliente (bajó con la ruta), sin el detalle.
    if (!value && client.value?.pay_score && !isOnline.value) {
      const score = PAY_SCORES[client.value.pay_score]
      return {
        score: client.value.pay_score, label: score.label, text: score.text, tone: score.tone,
        onTime: `${client.value.on_time_pct ?? 0} %`,
        stats: [
          { label: 'Vencidas', value: String(client.value.overdue_installments ?? 0), danger: client.value.overdue_installments > 0 },
          { label: 'Máx. atraso', value: plural(client.value.max_days_late ?? 0, 'día', 'días') },
        ],
        loans: 'Con señal verás cada cuota y el calendario',
        lastPayment: '',
        calendar: [],
        weekdays: WEEKDAY_INITIALS,
      }
    }
    if (!value) return null
    const score = value.score ? PAY_SCORES[value.score] : null
    return {
      score: value.score,
      label: score?.label ?? 'Cliente nuevo',
      text: score?.text ?? 'Aún no le ha vencido ninguna cuota: el puntaje sale con sus primeros pagos.',
      tone: score?.tone ?? 'neutral',
      onTime: value.on_time_pct === null ? '—' : `${value.on_time_pct} %`,
      stats: [
        { label: 'A tiempo', value: String(value.installments.on_time) },
        { label: 'Tarde', value: String(value.installments.late) },
        { label: 'Vencidas', value: String(value.installments.overdue), danger: value.installments.overdue > 0 },
        { label: 'Máx. atraso', value: value.max_days_late ? plural(value.max_days_late, 'día', 'días') : '0 días' },
      ],
      loans: value.loans.total ? `${plural(value.loans.total, 'crédito', 'créditos')} · ${value.loans.paid} pagado${value.loans.paid === 1 ? '' : 's'} · ${value.loans.renewed} renovado${value.loans.renewed === 1 ? '' : 's'}` : 'Sin créditos',
      lastPayment: value.last_payment_at ? `Último pago ${relative(value.last_payment_at)}` : 'Aún no ha pagado',
      calendar: value.calendar.map((day) => ({ date: day.date, state: day.state })),
      weekdays: WEEKDAY_INITIALS,
    }
  })

  const location = computed(() => (client.value?.latitude !== null && client.value?.latitude !== undefined
    ? { lat: Number(client.value.latitude), lng: Number(client.value.longitude), accuracy: client.value.location_accuracy }
    : null))

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !client.value),
    client,
    eyebrow: computed(() => {
      const routes = [...new Set(activeLoans.value.map((loan) => loan.routeName).filter(Boolean))]
      return routes.length ? `Clientes · ${routes.join(' · ')}` : 'Clientes'
    }),
    documentLabel: computed(() => personDocument(client.value?.document_number)),
    since: computed(() => since(client.value?.created_at)),
    status: computed(() => (client.value?.is_blocked ? CLIENT_STATUS.blocked : CLIENT_STATUS.active)),
    // Cómo va hoy, de sus créditos activos: "Al día", "Atrasado · 2 cuotas" o "En mora · 5 cuotas".
    payState: computed(() => {
      const active = loans.value.filter((loan) => loan.status === 'active')
      if (!active.length) return null
      const overdue = active.reduce((sum, loan) => sum + (loan.overdue_count ?? 0), 0)
      if (!overdue) return { label: 'Al día', tone: 'success' }
      const mora = active.some((loan) => loan.state === 'mora')
      return { label: `${mora ? 'En mora' : 'Atrasado'} · ${plural(overdue, 'cuota', 'cuotas')}`, tone: mora ? 'danger' : 'warning' }
    }),
    data,
    location,
    // "Cómo llegar": en Google Maps o Waze, con la casa como destino.
    directions: computed(() => (location.value
      ? [
          { label: 'Google Maps', icon: 'icon-[solar--map-arrow-right-linear]', href: `https://www.google.com/maps/dir/?api=1&destination=${location.value.lat},${location.value.lng}` },
          { label: 'Waze', icon: 'icon-[solar--routing-2-linear]', href: `https://waze.com/ul?ll=${location.value.lat},${location.value.lng}&navigate=yes` },
        ]
      : [])),
    photos: computed(() => CLIENT_PHOTOS.map((slot) => ({ ...slot, title: clientPhotoTitle(slot), url: client.value?.[`${slot.field}_url`] ?? null })).filter((slot) => slot.url)),
    canUpdate: computed(() => validatePermissions('clients-update')),
    editTo: computed(() => ({ name: 'clients-edit', params: { id: id.value } })),
    activeLoans,
    pastLoans,
    today,
    behavior,
    loadingBehavior: computed(() => loadingHistory.value && isOnline.value),
    behaviorOffline: computed(() => !payHistory.value && !isOnline.value && !client.value?.pay_score),
    summary: computed(() => [
      { label: 'Créditos', value: String(loans.value.filter((loan) => ['active', 'paid', 'renewed'].includes(loan.status)).length) },
      { label: 'Activos', value: String(activeLoans.value.length) },
      { label: 'Último pago', value: payHistory.value?.last_payment_at ? new Date(payHistory.value.last_payment_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '') : '—' },
    ]),
    canLend: computed(() => validatePermissions('loans-create') && !client.value?.is_blocked),
    lendTo: computed(() => ({ name: 'loans-create', query: { client: id.value, from: from.value } })),
  }
}
