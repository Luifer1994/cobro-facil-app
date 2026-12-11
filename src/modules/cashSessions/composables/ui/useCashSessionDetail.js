import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetCashSession } from '@/modules/cashSessions/composables/queries'
import { useCloseCashForm, useOpenCashForm, useTopUpCashForm } from '@/modules/cashSessions/composables/forms'
import { CASH_ROWS } from '@/modules/cashSessions/constants'
import { money, time } from '@/lib/format'

/**
 * Liquidar a un cobrador (docs/design-system: liquidacion-detalle, sin conteo de billetes): lo que dice el sistema,
 * lo que llegó por otros medios, las recargas y el efectivo que entregó con la diferencia en vivo. Al cerrar, abrir la
 * caja siguiente (otro turno o el día siguiente) desde ahí mismo.
 */
export const useCashSessionDetail = () => {
  const route = useRoute()
  const router = useRouter()
  const id = computed(() => String(route.params.id))
  const { session, isLoading } = useGetCashSession(id)
  const closeForm = useCloseCashForm(session)
  const topUpForm = useTopUpCashForm()
  const openForm = useOpenCashForm({ onOpened: (next) => router.replace({ name: 'settlement-show', params: { id: next.id } }) })

  const isOpen = computed(() => session.value?.status === 'open')
  const totals = computed(() => session.value?.totals ?? null)

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !session.value),
    session,
    isOpen,
    title: computed(() => (session.value ? `${isOpen.value ? 'Liquidar a' : 'Caja de'} ${session.value.collector?.name ?? ''}` : '')),
    eyebrow: computed(() => {
      const value = session.value
      if (!value) return ''
      return [`Ruta ${value.route?.name ?? ''}`, `abrió ${time(value.opened_at)}`, value.closed_at && `liquidada ${time(value.closed_at)}`].filter(Boolean).join(' · ')
    }),
    rows: computed(() => {
      const value = session.value
      if (!value || !totals.value) return []
      const amounts = { base: value.base_amount, ...totals.value }
      const notes = { cash_collected: `${totals.value.cash_payments} pagos`, lent_cash: `${totals.value.loans} créditos`, expenses: `${totals.value.expenses_count} gastos` }
      return CASH_ROWS.map((row) => ({ ...row, value: money(amounts[row.key] ?? 0), note: notes[row.key] ?? '' }))
    }),
    expectedLabel: computed(() => money(session.value?.expected_cash ?? 0)),
    negative: computed(() => (session.value?.expected_cash ?? 0) < 0),
    others: computed(() => (totals.value?.other_methods ?? []).map((method) => ({ ...method, label: `${method.name} · ${method.count} ${method.count === 1 ? 'pago' : 'pagos'}`, value: money(method.amount) }))),
    othersTotal: computed(() => money(totals.value?.other_collected ?? 0)),
    topUps: computed(() => (session.value?.top_ups ?? []).map((topUp) => ({ ...topUp, label: `${money(topUp.amount)} · ${time(topUp.at)}`, detail: [topUp.note, topUp.by].filter(Boolean).join(' · ') }))),
    result: computed(() => {
      const value = session.value
      if (!value || isOpen.value) return null
      return {
        counted: money(value.counted_cash ?? 0),
        tone: value.difference === 0 ? 'success' : 'danger',
        title: value.difference === 0 ? 'Cuadró' : value.difference < 0 ? `Faltaron ${money(-value.difference)}` : `Sobraron ${money(value.difference)}`,
        note: [value.close_note, value.closed_by && `Liquidó ${value.closed_by}`].filter(Boolean).join(' · '),
      }
    }),
    backTo: { name: 'settlement' },
    ...closeForm,
    ...topUpForm,
    ...openForm,
    startNext: () => openForm.startOpen({ user_id: session.value.user_id, route_id: session.value.collection_route_id, name: session.value.collector?.name, route: session.value.route?.name }, session.value.base_amount),
  }
}
