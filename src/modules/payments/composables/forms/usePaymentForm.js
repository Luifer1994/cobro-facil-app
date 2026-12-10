import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQueryClient } from '@tanstack/vue-query'
import { useGetPaymentContext } from '@/modules/payments/composables/queries'
import { useCreatePayment } from '@/modules/payments/composables/mutations'
import { paymentKeys } from '@/modules/payments/cache'
import { useSaveClientLocation } from '@/modules/clients/composables/mutations'
import { useCurrentPosition } from '@/composables/device'
import { useBackNavigation } from '@/composables/navigation'
import { distance as distanceLabel, documentNumber, initials, money } from '@/lib/format'
import { dateKey } from '@/lib/loan'
import { distanceMeters } from '@/lib/utils'

const HOUSE_MAX_ACCURACY = 100

/**
 * Cobrar a un crédito: lo de hoy (vencido + cuota del día) ya puesto, atajos, teclado, cómo pagó, foto y cómo se
 * reparte en vivo (igual que el API). El id del pago se arma al abrir: si tocan dos veces "Registrar" no queda doble.
 * Si el cliente no tiene el pin de la casa, deja guardar la ubicación del celular (con GPS preciso) para el mapa.
 */
export const usePaymentForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const loanId = computed(() => String(route.params.loanId))
  const { context, isLoading, isError, errorMessage } = useGetPaymentContext(loanId)
  const { create, isPending, errors } = useCreatePayment()
  const { position, denied, locate } = useCurrentPosition()
  const queryClient = useQueryClient()
  const { saveLocation, isPending: savingHouse } = useSaveClientLocation({
    onSaved: (location) => {
      queryClient.setQueryData(paymentKeys.context(loanId.value), (old) => (old ? { ...old, client_location: { lat: location.latitude, lng: location.longitude } } : old))
      queryClient.invalidateQueries({ queryKey: paymentKeys.day() })
    },
  })
  const paymentId = crypto.randomUUID()
  const today = dateKey(new Date())

  const amount = ref(0)
  const methodId = ref('')
  const evidence = ref(null)
  const note = ref('')

  const loan = computed(() => context.value?.loan ?? null)

  watch(context, (value) => {
    if (!value || methodId.value) return
    const { loan: current, payment_methods: methods } = value
    amount.value = Math.min(current.to_collect_today || current.installment_amount, current.balance)
    methodId.value = (methods.find((method) => method.is_system) ?? methods[0])?.id ?? ''
  }, { immediate: true })

  const distanceToHouse = computed(() => {
    const house = context.value?.client_location
    if (!house || !position.value || denied.value) return null
    return distanceMeters(position.value, house)
  })

  const blocker = computed(() => {
    if (!loan.value) return ''
    if (amount.value > loan.value.balance) return `Debe ${money(loan.value.balance)}: no puede pagar más que el saldo.`
    return ''
  })

  const save = () => {
    if (!amount.value || blocker.value || !methodId.value) return
    create({
      id: paymentId,
      loan_id: loanId.value,
      amount: amount.value,
      payment_method_id: methodId.value,
      evidence: evidence.value,
      note: note.value.trim() || null,
      ...(position.value && !denied.value
        ? { latitude: position.value.lat, longitude: position.value.lng, location_accuracy: position.value.accuracy ?? null }
        : {}),
    })
  }

  const apiError = (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : '')

  return {
    loading: isLoading,
    failed: isError,
    failedMessage: computed(() => errorMessage.value || 'No pudimos abrir este crédito.'),
    loan,
    clientDetail: computed(() => (loan.value ? `${loan.value.code} · CC ${documentNumber(loan.value.client?.document_number, 'CC')}` : '')),
    figures: computed(() => (loan.value
      ? [
          { label: 'Cuota', value: money(loan.value.installment_amount) },
          { label: 'Atrasado', value: money(loan.value.overdue) },
          { label: 'Saldo', value: money(loan.value.balance) },
        ]
      : [])),
    todayLabel: computed(() => money(loan.value?.to_collect_today ?? 0)),
    todayNote: computed(() => {
      const value = loan.value
      if (!value) return ''
      if (value.overdue_count === 1) return 'No pagó la anterior: la cuota atrasada se suma a la de hoy.'
      if (value.overdue_count > 1) return `Debe ${value.overdue_count} cuotas atrasadas (${value.days_late} días): se suman a la de hoy.`
      if (!value.to_collect_today) return 'Hoy no le toca: lo que pague se abona a sus cuotas.'
      return 'Va al día.'
    }),
    amount,
    quick: computed(() => {
      const value = loan.value
      if (!value) return []
      return [
        value.to_collect_today > 0 && { label: 'Lo de hoy', value: Math.min(value.to_collect_today, value.balance) },
        { label: 'Una cuota', value: Math.min(value.installment_amount, value.balance) },
        { label: 'Todo el saldo', value: value.balance },
      ].filter(Boolean)
    }),
    installments: computed(() => (loan.value?.installments ?? []).map((row) => ({ n: row.number, fecha: row.due_date, valor: row.amount, pagado: row.paid }))),
    today,
    overpaymentMode: computed(() => context.value?.settings.overpayment_mode ?? 'next'),
    methodId,
    methods: computed(() => (context.value?.payment_methods ?? []).map((method) => ({
      id: method.id,
      label: method.name,
      short: method.is_system ? '$' : initials(method.name).slice(0, 2),
      bg: method.is_system ? 'var(--primary-soft)' : 'var(--muted)',
      fg: method.is_system ? 'var(--primary-soft-foreground)' : 'var(--foreground)',
    }))),
    evidence,
    note,
    locationNote: computed(() => {
      if (denied.value) return 'Sin ubicación: activa el GPS para saber si cobraste en la casa.'
      if (distanceToHouse.value === null) return context.value?.client_location ? 'Buscando tu ubicación…' : 'El cliente no tiene el pin de la casa.'
      return `Estás a ${distanceLabel(distanceToHouse.value)} de la casa del cliente.`
    }),
    houseAction: computed(() => {
      if (!loan.value || context.value?.client_location || denied.value || !position.value) return null
      const accuracy = position.value.accuracy ?? 0
      return accuracy > HOUSE_MAX_ACCURACY
        ? { kind: 'retry', label: `GPS impreciso (± ${accuracy} m): volver a leer`, hint: 'Sal a la puerta o espera unos segundos para que el GPS afine.' }
        : { kind: 'save', label: 'Guardar esta ubicación como la casa', hint: `Si estás en la casa del cliente, guárdala (± ${accuracy} m): la próxima vez sale en el mapa.` }
    }),
    savingHouse,
    saveHouse: () => {
      if (!position.value || denied.value) return
      if ((position.value.accuracy ?? 0) > HOUSE_MAX_ACCURACY) return locate()
      saveLocation({ id: loan.value.client.id, latitude: position.value.lat, longitude: position.value.lng, location_accuracy: position.value.accuracy })
    },
    farFromHouse: computed(() => (distanceToHouse.value ?? 0) > 300),
    blocker,
    error: (key) => apiError(key),
    canSave: computed(() => amount.value > 0 && !blocker.value && !!methodId.value),
    submitLabel: computed(() => `Registrar ${money(amount.value)}`),
    saving: isPending,
    save,
    cancel: goBack,
  }
}
