import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetClientById } from '@/modules/clients/composables/queries'
import { useClientLookup } from '@/modules/clients/composables/ui'
import { useGetLoanContext, useGetLoansByClient } from '@/modules/loans/composables/queries'
import { useCreateLoan } from '@/modules/loans/composables/mutations'
import { useLoanDelivery, useLoanPlan } from '@/modules/loans/composables/ui'
import { FREQUENCY_OPTIONS, ROUNDING_OPTIONS } from '@/modules/settings/constants'
import { loanSchema } from '@/modules/loans/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { documentNumber, money, phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'
import { useReturnTo } from '@/composables/navigation'

const emptyLoan = () => ({
  client_id: '',
  amount: null,
  interest_rate: 20,
  installments_count: 24,
  frequency: 'diario',
  every_days: null,
  off_days: [0],
  skip_holidays: true,
  rounding: 100,
  charges: [],
  disbursements: [],
})

const OPEN = ['active', 'pending']

/**
 * Nuevo crédito en la ruta activa, en tres pasos: cliente (por cédula), condiciones con el plan en vivo y entrega
 * (cargos que se descuentan y uno o varios medios).
 * Si la cédula no existe se registra ahí mismo en `ClientCreateModal` (se abre solo al buscar), sin salir del crédito.
 */
export const useLoanForm = () => {
  const { from } = useReturnTo()
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const { context, isLoading } = useGetLoanContext()
  const { create, isPending, errors } = useCreateLoan(context)
  const form = useZodForm(loanSchema, emptyLoan)
  const client = ref(null)

  const selectClient = (found) => {
    client.value = found
    form.values.value.client_id = found.id
  }
  const canRegisterClient = computed(() => validatePermissions(['clients-create', 'loans-create']))
  const registering = ref(false)
  const lookup = useClientLookup({
    onFound: selectClient,
    onMissing: () => { if (canRegisterClient.value) registering.value = true },
  })
  const changeClient = () => {
    client.value = null
    form.values.value.client_id = ''
    lookup.reset()
  }

  const preselectedId = computed(() => (route.query.client ? String(route.query.client) : null))
  const { client: preselected } = useGetClientById(preselectedId)
  watch(preselected, (value) => { if (value && !client.value) selectClient(value) }, { immediate: true })

  const { loans: clientLoans } = useGetLoansByClient(computed(() => client.value?.id ?? null))
  const routeId = computed(() => context.value?.route?.id)
  const openHere = computed(() => clientLoans.value.find((loan) => loan.route?.id === routeId.value && OPEN.includes(loan.status)) ?? null)
  const openElsewhere = computed(() => clientLoans.value.filter((loan) => loan.route?.id !== routeId.value && OPEN.includes(loan.status)))

  const { summary, blocker, notice } = useLoanPlan(form.values, context)
  const delivery = useLoanDelivery(form, context, summary)

  let defaultsApplied = false
  watch(context, (value) => {
    if (!value || defaultsApplied) return
    defaultsApplied = true
    const { settings } = value
    Object.assign(form.values.value, {
      interest_rate: settings.default_interest,
      frequency: settings.frequencies.includes('diario') ? 'diario' : settings.frequencies[0],
      off_days: [...settings.off_days],
      skip_holidays: settings.skip_holidays,
      rounding: settings.rounding,
      ...delivery.defaults(settings),
    })
  }, { immediate: true })
  watch(errors, (value) => { form.apiErrors.value = { ...value } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const clientBlocker = computed(() => {
    if (!client.value) return ''
    if (client.value.is_blocked) return `${client.value.name} está bloqueado: no se le puede prestar.`
    if (openHere.value) return `Ya tiene el crédito ${openHere.value.code} abierto en esta ruta. Renuévalo en vez de abrir otro.`
    return ''
  })

  const save = () => {
    if (clientBlocker.value || blocker.value || delivery.deliveryError.value) return
    form.submit((values) => create({ ...delivery.payload(values), client: client.value, returnTo: from.value }))
  }

  return {
    loading: isLoading,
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
      ? [`CC ${documentNumber(client.value.document_number, 'CC')}`, client.value.phone && phone(client.value.phone)].filter(Boolean).join(' · ')
      : '')),
    clientTo: computed(() => (client.value && validatePermissions('clients-show') ? { name: 'clients-show', params: { id: client.value.id } } : null)),
    changeClient,
    clientBlocker,
    openHereTo: computed(() => (openHere.value ? { name: 'loans-renew', params: { id: openHere.value.id } } : null)),
    openElsewhere: computed(() => openElsewhere.value.map((loan) => `${loan.code} en ruta ${loan.route?.name}: debe ${money(loan.balance)}`)),
    clientError: computed(() => form.fieldError('client_id') || ''),
    amount: field('amount'),
    interestRate: field('interest_rate'),
    installmentsCount: field('installments_count'),
    frequency: field('frequency'),
    everyDays: field('every_days'),
    offDays: field('off_days'),
    skipHolidays: field('skip_holidays'),
    rounding: field('rounding'),
    interestOptions: computed(() => (context.value?.settings.interest_options ?? []).map((rate) => ({ label: `${rate} %`, value: Number(rate) }))),
    canChangeInterest: computed(() => !!context.value?.lender.can_change_interest),
    frequencyOptions: computed(() => FREQUENCY_OPTIONS.filter((option) => context.value?.settings.frequencies.includes(option.value))),
    roundingOptions: ROUNDING_OPTIONS,
    amountHint: computed(() => {
      const routeCap = context.value?.route?.max_loan_amount
      const limit = context.value?.lender?.loan_limit
      return [routeCap && `Tope de la ruta: ${money(routeCap)}`, limit && `tu tope sin aprobación: ${money(limit)}`].filter(Boolean).join(' · ')
    }),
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
    canSave: computed(() => !!client.value && !clientBlocker.value && !blocker.value && !delivery.deliveryError.value),
    submitLabel: computed(() => (notice.value ? 'Enviar a aprobación' : summary.value ? `Crear y entregar ${money(summary.value.delivered)}` : 'Crear y entregar')),
    saving: isPending,
    save,
    cancel: goBack,
  }
}
