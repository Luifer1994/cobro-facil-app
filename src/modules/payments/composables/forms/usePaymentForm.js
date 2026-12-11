import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentContext } from '@/modules/payments/composables/queries'
import { useCreatePayment } from '@/modules/payments/composables/mutations'
import { useSaveClientLocation } from '@/modules/clients/composables/mutations'
import { useCurrentPosition } from '@/composables/device'
import { useBackNavigation, useReturnTo } from '@/composables/navigation'
import { distance as distanceLabel, documentNumber, initials, money } from '@/lib/format'
import { dateKey } from '@/lib/loan'
import { distanceMeters } from '@/lib/utils'
import { uuidv7 } from '@/sync/outbox'
import { useMethodSplitForm } from '@/modules/paymentMethods/composables'
import { validatePermissions } from '@/plugins/permissions'

const HOUSE_MAX_ACCURACY = 100

/**
 * Cobrar a un crédito: lo de hoy (vencido + cuota del día) ya puesto, atajos, teclado, cómo pagó, foto y cómo se
 * reparte en vivo (igual que el API). El id del pago se arma al abrir: si tocan dos veces "Registrar" no queda doble.
 * Si el cliente no tiene el pin de la casa, deja guardar la ubicación del celular (con GPS preciso) para el mapa.
 */
export const usePaymentForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const { from } = useReturnTo()
  const loanId = computed(() => String(route.params.loanId))
  const { context, isLoading, isError, errorMessage } = useGetPaymentContext(loanId)
  const { create, isPending, errors } = useCreatePayment()
  const { position, denied, locate } = useCurrentPosition()
  // La pantalla lee la base del celular: al guardar la casa, el contexto y el mapa se actualizan solos.
  const { saveLocation, isPending: savingHouse } = useSaveClientLocation()
  // El id se arma al abrir (dos toques en "Registrar" no duplican). La pantalla se reutiliza al pasar a otro crédito
  // (p. ej. desde el mapa): ahí todo vuelve a empezar, con id nuevo.
  let paymentId = uuidv7()
  let groupId = uuidv7()
  const today = dateKey(new Date())

  const amount = ref(0)
  const evidence = ref(null)
  const note = ref('')

  const loan = computed(() => context.value?.loan ?? null)
  const split = useMethodSplitForm(() => context.value?.payment_methods ?? [], amount)

  // El valor sugerido se pone una vez por crédito (si el contexto se refresca no pisa lo que escribió).
  let filledFor = null
  watch(context, (value) => {
    if (!value || filledFor === value.loan.id) return
    filledFor = value.loan.id
    amount.value = Math.min(value.loan.to_collect_today || value.loan.installment_amount, value.loan.balance)
  }, { immediate: true })
  watch(loanId, () => {
    paymentId = uuidv7()
    groupId = uuidv7()
    filledFor = null
    amount.value = 0
    evidence.value = null
    note.value = ''
    split.reset()
  })

  const distanceToHouse = computed(() => {
    const house = context.value?.client_location
    if (!house || !position.value || denied.value) return null
    return distanceMeters(position.value, house)
  })

  const blocker = computed(() => {
    if (!loan.value) return ''
    if (amount.value > loan.value.balance) return `Debe ${money(loan.value.balance)}: no puede pagar más que el saldo.`
    if (split.splitError.value) return split.splitError.value
    if (split.proofNeeded.value && !evidence.value) return 'Ese medio pide la captura del pago: toma la foto.'
    return ''
  })

  const save = () => {
    if (!amount.value || blocker.value || !split.methodId.value) return
    create({
      returnTo: from.value,
      id: paymentId,
      groupId,
      loanId: loanId.value,
      parts: split.payloadParts(),
      evidence: evidence.value,
      note: note.value.trim() || null,
      position: position.value && !denied.value ? position.value : null,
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
    methodId: split.methodId,
    methods: split.methods,
    parts: split.parts,
    splitting: split.splitting,
    canAddPart: split.canAddPart,
    addPart: split.addPart,
    removePart: split.removePart,
    partOptions: split.partOptions,
    mainLabel: split.mainLabel,
    // Sin cuentas propias: enlace para agregar su Nequi (el administrador también se la puede crear).
    addAccountTo: computed(() => (validatePermissions('cash-own') && !(split.methods.value ?? []).some((method) => method.own) ? { name: 'my-accounts' } : null)),
    methodInfos: split.infos,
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
    canSave: computed(() => amount.value > 0 && !blocker.value && !!split.methodId.value),
    submitLabel: computed(() => `Registrar ${money(amount.value)}`),
    saving: isPending,
    save,
    cancel: goBack,
  }
}
