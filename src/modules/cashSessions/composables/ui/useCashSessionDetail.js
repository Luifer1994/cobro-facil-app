import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetCashSession } from '@/modules/cashSessions/composables/queries'
import { useCloseCashForm, useOpenCashForm, useTopUpCashForm } from '@/modules/cashSessions/composables/forms'
import { cashAccountRows } from '@/modules/cashSessions/local'
import { useGetActivePaymentMethods } from '@/modules/paymentMethods/composables'
import { money, time } from '@/lib/format'

/**
 * Liquidar a una persona (docs/design-system: liquidacion-detalle), cuenta por cuenta: lo que debería tener en efectivo
 * y en cada cuenta personal (base + recargas + recibió − prestó − gastó), lo que llegó a cuentas del negocio, las
 * recargas y el cierre (lo que tiene, lo que entrega y a dónde, lo que le queda de base). Al cerrar, abrir la siguiente
 * caja con lo que le quedó en cada cuenta.
 */
export const useCashSessionDetail = () => {
  const route = useRoute()
  const router = useRouter()
  const id = computed(() => String(route.params.id))
  const { session, isLoading } = useGetCashSession(id)
  const closeForm = useCloseCashForm(session)
  const topUpForm = useTopUpCashForm()
  const openForm = useOpenCashForm({ onOpened: (next) => router.replace({ name: 'settlement-show', params: { id: next.id } }) })
  const { data: methods } = useGetActivePaymentMethods()

  const isOpen = computed(() => session.value?.status === 'open')
  const totals = computed(() => session.value?.totals ?? null)
  const handAccounts = computed(() => session.value?.hand_accounts ?? [])

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !session.value),
    session,
    isOpen,
    title: computed(() => (session.value ? `${isOpen.value ? 'Liquidar a' : 'Caja de'} ${session.value.collector?.name ?? ''}` : '')),
    eyebrow: computed(() => {
      const value = session.value
      if (!value) return ''
      return [`abrió ${time(value.opened_at)}`, value.opened_by && `por ${value.opened_by}`, value.closed_at && `liquidada ${time(value.closed_at)}`].filter(Boolean).join(' · ')
    }),
    accounts: computed(() => cashAccountRows(totals.value?.accounts ?? [])),
    activity: computed(() => (totals.value ? `${totals.value.cash_payments ?? 0} cobros · ${totals.value.loans ?? 0} créditos · ${totals.value.expenses_count ?? 0} gastos` : '')),
    expectedLabel: computed(() => money(session.value?.expected_cash ?? 0)),
    negative: computed(() => (totals.value?.accounts ?? []).some((account) => account.expected < 0)),
    others: computed(() => (totals.value?.other_methods ?? []).map((method) => ({ ...method, detail: `${method.count} ${method.count === 1 ? 'pago' : 'pagos'}`, value: money(method.amount) }))),
    othersTotal: computed(() => money(totals.value?.other_collected ?? 0)),
    topUps: computed(() => (session.value?.top_ups ?? []).map((topUp) => ({ ...topUp, label: `${money(topUp.amount)} · ${topUp.method ?? 'Efectivo'} · ${time(topUp.at)}`, detail: [topUp.note, topUp.by].filter(Boolean).join(' · ') }))),
    // A dónde entrega: en mano o transfiriendo a una cuenta del negocio (p. ej. el Nequi del dueño).
    deliverOptions: computed(() => [{ label: 'En mano', value: null }, ...(methods.value ?? []).filter((method) => method.kind === 'business').map((method) => ({ label: `A ${method.name}`, value: method.id }))]),
    topUpOptions: computed(() => handAccounts.value.map((account) => ({ label: account.is_system ? 'Efectivo (en mano)' : `${account.name} (consignación)`, value: account.is_system ? null : account.id }))),
    result: computed(() => {
      const value = session.value
      if (!value || isOpen.value) return null
      return {
        tone: value.difference === 0 ? 'success' : 'danger',
        title: value.difference === 0 ? 'Cuadró' : value.difference < 0 ? `Faltaron ${money(-value.difference)}` : `Sobraron ${money(value.difference)}`,
        note: [value.close_note, value.closed_by && `Liquidó ${value.closed_by}`].filter(Boolean).join(' · '),
        accounts: (value.accounts ?? []).map((account) => ({
          id: account.payment_method_id,
          name: account.name,
          logo: account.logo_url,
          isCash: !!account.is_system,
          lines: [
            { label: 'Debía tener', value: money(account.expected ?? 0) },
            { label: 'Tenía', value: money(account.counted ?? 0) },
            { label: account.delivered_to ? `Entregó a ${account.delivered_to}` : 'Entregó en mano', value: money(account.delivered ?? 0) },
            { label: 'Le quedó de base', value: money(account.kept ?? 0) },
          ],
        })),
      }
    }),
    backTo: { name: 'settlement' },
    ...closeForm,
    ...topUpForm,
    ...openForm,
    startTopUp: () => topUpForm.startTopUp(session.value.id, null),
    startNext: () => openForm.startOpen({ user_id: session.value.user_id, name: session.value.collector?.name, hand_accounts: handAccounts.value }, session.value.next_base ?? {}),
  }
}
