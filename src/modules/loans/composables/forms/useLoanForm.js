import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetClientById } from '@/modules/clients/composables/queries'
import { useClientLookup } from '@/modules/clients/composables/ui'
import { useGetLoanById, useGetLoanContext, useGetLoansByClient } from '@/modules/loans/composables/queries'
import { useCreateLoan, useRenewLoan } from '@/modules/loans/composables/mutations'
import { useLoanDelivery, useLoanPlan } from '@/modules/loans/composables/ui'
import { INSTALLMENT_SUGGESTIONS, WEEKDAY_NAMES } from '@/modules/loans/constants'
import { FREQUENCY_OPTIONS, roundingOptions } from '@/modules/settings/constants'
import { loanSchema } from '@/modules/loans/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation, useReturnTo } from '@/composables/navigation'
import { money, personDocument, phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'
import { country, holidaysWord } from '@/lib/country'

const emptyLoan = () => ({
  client_id: '',
  amount: null,
  interest_rate: 20,
  installments_count: 24,
  frequency: 'diario',
  every_days: null,
  off_days: [0],
  skip_holidays: true,
  rounding: country().money.rounding,
  charges: [],
  disbursements: [],
})

const OPTION_KEYS = ['off_days', 'skip_holidays', 'rounding']

/**
 * Prestar, en una sola pantalla: cliente, cuánta plata le entregas y el plan en vivo.
 * Si el cliente ya debe en esta ruta (o se entró por "Renovar"), el saldo se suma solo: el crédito nuevo es lo que se
 * le entrega hoy más lo que debía, y el anterior queda "Renovado". Lo que se escribe es siempre la plata nueva (`cash`);
 * `amount`, lo que viaja, es el crédito completo.
 * Si la cédula no existe se registra ahí mismo en `ClientCreateModal` (se abre solo al buscar), sin salir del crédito.
 */
export const useLoanForm = () => {
  const { from } = useReturnTo()
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const { context, isLoading: loadingContext } = useGetLoanContext()
  const { create, isPending: creating, errors: createErrors } = useCreateLoan(context)
  const { renew, isPending: renewing, errors: renewErrors } = useRenewLoan(context)
  const form = useZodForm(loanSchema, emptyLoan)
  const picked = ref(null)

  // Quién: por "Renovar" ya viene; si no, se busca por cédula.
  const renewRouteId = computed(() => (route.params.id ? String(route.params.id) : null))
  const selectClient = (found) => { picked.value = found }
  const canRegisterClient = computed(() => validatePermissions(['clients-create', 'loans-create']))
  const registering = ref(false)
  const lookup = useClientLookup({
    onFound: selectClient,
    onMissing: () => { if (canRegisterClient.value) registering.value = true },
  })
  const changeClient = () => {
    picked.value = null
    lookup.reset()
  }
  const preselectedId = computed(() => (route.query.client ? String(route.query.client) : null))
  const { client: preselected } = useGetClientById(preselectedId)
  watch(preselected, (value) => { if (value && !picked.value) selectClient(value) }, { immediate: true })

  const { loans: clientLoans } = useGetLoansByClient(computed(() => picked.value?.id ?? null))
  const routeId = computed(() => context.value?.route?.id)
  const loansHere = computed(() => clientLoans.value.filter((loan) => loan.route?.id === routeId.value))
  const activeHere = computed(() => loansHere.value.find((loan) => loan.status === 'active') ?? null)
  const pendingHere = computed(() => loansHere.value.find((loan) => loan.status === 'pending') ?? null)
  const openElsewhere = computed(() => clientLoans.value.filter((loan) => loan.route?.id !== routeId.value && ['active', 'pending'].includes(loan.status)))

  // El crédito que se cierra con este, si hay.
  const previousId = computed(() => renewRouteId.value ?? activeHere.value?.id ?? null)
  const { loan: previousLoan, isLoading: loadingPrevious } = useGetLoanById(previousId)
  const previous = computed(() => (previousLoan.value?.id === previousId.value ? previousLoan.value : null))
  const client = computed(() => (renewRouteId.value ? previous.value?.client ?? null : picked.value))
  watch(client, (value) => { form.values.value.client_id = value?.id ?? '' }, { immediate: true })

  const cash = ref(null)
  const balance = computed(() => previous.value?.balance ?? 0)
  watch([cash, balance], ([value, owed]) => { form.values.value.amount = value === null || value === undefined ? null : value + owed })

  const { summary, blocker, notice } = useLoanPlan(form.values, context, balance)
  const delivery = useLoanDelivery(form, context, summary)
  const canChangeInterest = computed(() => !!context.value?.lender.can_change_interest)

  // Condiciones de arranque: las del crédito anterior si lo hay; si no, las del negocio.
  let started = false
  watch([context, previous], ([value, last], [, before] = []) => {
    if (!value) return
    if (!started) Object.assign(form.values.value, delivery.defaults(value.settings))
    else if (last?.id === before?.id) return
    started = true
    const { settings } = value
    const rateAllowed = last && (canChangeInterest.value || settings.interest_options.map(Number).includes(Number(last.interest_rate)))
    Object.assign(form.values.value, {
      interest_rate: rateAllowed ? last.interest_rate : settings.default_interest,
      installments_count: last?.installments_count ?? form.values.value.installments_count,
      frequency: [last?.frequency, 'diario'].find((key) => settings.frequencies.includes(key)) ?? settings.frequencies[0],
      every_days: last?.every_days ?? null,
      off_days: [...(last?.off_days ?? settings.off_days)],
      skip_holidays: last?.skip_holidays ?? settings.skip_holidays,
      rounding: last?.rounding ?? settings.rounding,
    })
  }, { immediate: true })
  watch([createErrors, renewErrors], ([onCreate, onRenew]) => { form.apiErrors.value = { ...onCreate, ...onRenew } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const notRenewable = computed(() => {
    const loan = previous.value
    if (!loan) return ''
    if (loan.status !== 'active') return 'Solo se renueva un crédito activo.'
    if (loan.route?.id !== routeId.value) return `Este crédito es de la ruta ${loan.route?.name}. Cámbiate a esa ruta para renovarlo.`
    if (loan.renewal) return 'Ya hay una renovación de este crédito esperando aprobación.'
    if (!validatePermissions('loans-renew')) return `Debe ${money(loan.balance)} del crédito ${loan.code} y no tienes permiso para renovar.`
    return ''
  })
  const clientBlocker = computed(() => {
    if (!client.value) return ''
    if (client.value.is_blocked) return `${client.value.name} está bloqueado: no se le puede prestar.`
    if (notRenewable.value) return notRenewable.value
    if (pendingHere.value) return `Ya tiene el crédito ${pendingHere.value.code} esperando aprobación en esta ruta.`
    return ''
  })
  const resolving = computed(() => !!previousId.value && !previous.value)
  const canSave = computed(() => !!client.value && !resolving.value && !clientBlocker.value && !blocker.value && !delivery.deliveryError.value)

  const save = () => {
    if (!canSave.value) return
    form.submit((values) => {
      const { client_id: clientId, ...terms } = delivery.payload(values)
      if (previous.value) renew({ id: previous.value.id, ...terms, returnTo: from.value })
      else create({ client_id: clientId, ...terms, client: client.value, returnTo: from.value })
    })
  }

  const optionsLabel = computed(() => {
    const terms = form.values.value
    const days = [...terms.off_days].sort().map((day) => WEEKDAY_NAMES[day].toLowerCase()).join(', ')
    const charges = terms.charges.length
    return [
      days ? `No se cobra ${days}` : 'Se cobra todos los días',
      `${terms.skip_holidays ? 'salta' : 'cobra'} ${holidaysWord()}`,
      charges ? `${charges} ${charges === 1 ? 'cargo' : 'cargos'}` : 'sin cargos',
    ].join(' · ')
  })

  return {
    loading: computed(() => loadingContext.value || (!!renewRouteId.value && loadingPrevious.value)),
    notFound: computed(() => !!renewRouteId.value && !loadingPrevious.value && !previous.value),
    title: computed(() => (renewRouteId.value ? 'Renovar crédito' : 'Nuevo crédito')),
    eyebrow: computed(() => (context.value ? `Ruta ${context.value.route.name} · lo entrega ${context.value.lender.name}` : 'Créditos')),
    lookupDocument: lookup.documentNumber,
    lookupSearching: lookup.searching,
    lookupError: lookup.error,
    lookupMissing: computed(() => lookup.status.value === 'missing' && !client.value),
    searchDocument: lookup.search,
    canRegisterClient,
    registering,
    openRegister: () => { registering.value = true },
    registerDocument: lookup.documentNumber,
    selectClient,
    client,
    clientDetail: computed(() => (client.value
      ? [personDocument(client.value.document_number), client.value.phone && phone(client.value.phone)].filter(Boolean).join(' · ')
      : '')),
    clientTo: computed(() => (client.value && validatePermissions('clients-show') ? { name: 'clients-show', params: { id: client.value.id } } : null)),
    canChangeClient: computed(() => !renewRouteId.value),
    changeClient,
    clientBlocker,
    openElsewhere: computed(() => openElsewhere.value.map((loan) => `${loan.code} en ruta ${loan.route?.name}: debe ${money(loan.balance)}`)),
    clientError: computed(() => form.fieldError('client_id') || ''),
    previousNote: computed(() => (previous.value && !clientBlocker.value
      ? { title: `Debe ${money(balance.value)} del crédito ${previous.value.code}`, text: 'Se suma solo al crédito nuevo y el anterior queda cerrado.' }
      : null)),
    amount: cash,
    amountHint: computed(() => {
      if (balance.value) return cash.value ? `${money(cash.value)} + ${money(balance.value)} que debe = crédito de ${money(cash.value + balance.value)}` : `Solo la plata nueva: los ${money(balance.value)} que debe se suman solos.`
      const routeCap = context.value?.route?.max_loan_amount
      const limit = context.value?.lender?.loan_limit
      return [routeCap && `Tope de la ruta: ${money(routeCap)}`, limit && `tu tope sin aprobación: ${money(limit)}`].filter(Boolean).join(' · ')
    }),
    interestRate: field('interest_rate'),
    installmentsCount: field('installments_count'),
    installmentOptions: computed(() => INSTALLMENT_SUGGESTIONS[form.values.value.frequency] ?? []),
    frequency: field('frequency'),
    everyDays: field('every_days'),
    offDays: field('off_days'),
    skipHolidays: field('skip_holidays'),
    rounding: field('rounding'),
    interestOptions: computed(() => (context.value?.settings.interest_options ?? []).map((rate) => ({ label: `${rate} %`, value: Number(rate) }))),
    canChangeInterest,
    frequencyOptions: computed(() => FREQUENCY_OPTIONS.filter((option) => context.value?.settings.frequencies.includes(option.value))),
    roundingOptions: computed(roundingOptions),
    optionsLabel,
    optionsOpen: computed(() => OPTION_KEYS.some((key) => form.groupError(key)) || !!form.groupError('charges')),
    chargeItems: delivery.chargeItems,
    chargeTypeOptions: delivery.chargeTypeOptions,
    canEditCharges: delivery.canEditCharges,
    canAddCharge: delivery.canAddCharge,
    chargesError: delivery.chargesError,
    addCharge: delivery.addCharge,
    removeCharge: delivery.removeCharge,
    updateCharge: delivery.updateCharge,
    deliveryRows: delivery.deliveryRows,
    methodOptions: delivery.methodOptions,
    canSplit: delivery.canSplit,
    addPart: delivery.addPart,
    removePart: delivery.removePart,
    updatePart: delivery.updatePart,
    deliveryError: delivery.deliveryError,
    summary,
    blocker,
    notice,
    error: (key) => form.fieldError(key) || '',
    canSave,
    submitLabel: computed(() => {
      if (notice.value) return 'Enviar a aprobación'
      const verb = previous.value ? 'Renovar' : 'Crear'
      return summary.value ? `${verb} y entregar ${money(summary.value.delivered)}` : `${verb} crédito`
    }),
    saving: computed(() => creating.value || renewing.value),
    save,
    cancel: goBack,
  }
}
