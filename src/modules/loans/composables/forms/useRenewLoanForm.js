import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetLoanById, useGetLoanContext } from '@/modules/loans/composables/queries'
import { useRenewLoan } from '@/modules/loans/composables/mutations'
import { useLoanPlan } from '@/modules/loans/composables/ui'
import { FREQUENCY_OPTIONS, ROUNDING_OPTIONS } from '@/modules/settings/constants'
import { loanTermsSchema } from '@/modules/loans/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { money } from '@/lib/format'

const emptyTerms = () => ({
  amount: null,
  interest_rate: 20,
  installments_count: 24,
  frequency: 'diario',
  every_days: null,
  off_days: [0],
  skip_holidays: true,
  rounding: 100,
  payment_method_id: '',
})

/** Renovar: nuevo crédito con las condiciones del anterior como punto de partida; se entrega el monto menos el saldo. */
export const useRenewLoanForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => String(route.params.id))
  const { loan, isLoading } = useGetLoanById(id)
  const { context, isLoading: loadingContext } = useGetLoanContext()
  const { renew, isPending, errors } = useRenewLoan()
  const form = useZodForm(loanTermsSchema, emptyTerms)

  watch([loan, context], ([previous, value]) => {
    if (!previous || !value || form.values.value.payment_method_id) return
    const methods = value.payment_methods
    form.reset({
      amount: previous.amount,
      interest_rate: previous.interest_rate,
      installments_count: previous.installments_count,
      frequency: value.settings.frequencies.includes(previous.frequency) ? previous.frequency : value.settings.frequencies[0],
      every_days: previous.every_days,
      off_days: [...previous.off_days],
      skip_holidays: previous.skip_holidays,
      rounding: previous.rounding,
      payment_method_id: (methods.find((method) => method.is_system) ?? methods[0])?.id ?? '',
    })
  }, { immediate: true })
  watch(errors, (value) => { form.apiErrors.value = { ...value } }, { deep: true })

  const balance = computed(() => loan.value?.balance ?? 0)
  const { summary, blocker, notice } = useLoanPlan(form.values, context, balance)

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const notRenewable = computed(() => {
    if (!loan.value) return ''
    if (loan.value.status !== 'active') return 'Solo se renueva un crédito activo.'
    if (loan.value.route?.id !== context.value?.route?.id) return `Este crédito es de la ruta ${loan.value.route?.name}. Cámbiate a esa ruta para renovarlo.`
    return ''
  })

  const save = () => {
    if (notRenewable.value || blocker.value) return
    form.submit((values) => renew({ id: id.value, ...values, every_days: values.frequency === 'cada' ? values.every_days : null }))
  }

  return {
    loading: computed(() => isLoading.value || loadingContext.value),
    notFound: computed(() => !isLoading.value && !loan.value),
    loan,
    eyebrow: computed(() => (loan.value ? `${loan.value.client?.name} · ${loan.value.code}` : 'Créditos')),
    notRenewable,
    balanceLabel: computed(() => money(balance.value)),
    newAmountLabel: computed(() => money(form.values.value.amount ?? 0)),
    deliveredLabel: computed(() => money(summary.value?.delivered ?? 0)),
    previousLabel: computed(() => (loan.value ? `Saldo del crédito ${loan.value.code} (${loan.value.installments_count - loan.value.paid_installments} cuotas)` : '')),
    amount: field('amount'),
    interestRate: field('interest_rate'),
    installmentsCount: field('installments_count'),
    frequency: field('frequency'),
    everyDays: field('every_days'),
    offDays: field('off_days'),
    skipHolidays: field('skip_holidays'),
    rounding: field('rounding'),
    paymentMethodId: field('payment_method_id'),
    interestOptions: computed(() => (context.value?.settings.interest_options ?? []).map((rate) => ({ label: `${rate} %`, value: Number(rate) }))),
    canChangeInterest: computed(() => !!context.value?.lender.can_change_interest),
    frequencyOptions: computed(() => FREQUENCY_OPTIONS.filter((option) => context.value?.settings.frequencies.includes(option.value))),
    roundingOptions: ROUNDING_OPTIONS,
    paymentMethods: computed(() => context.value?.payment_methods ?? []),
    summary,
    blocker,
    notice,
    error: (key) => form.fieldError(key) || '',
    canSave: computed(() => !notRenewable.value && !blocker.value),
    submitLabel: computed(() => (notice.value ? 'Enviar a aprobación' : summary.value ? `Renovar y entregar ${money(summary.value.delivered)}` : 'Renovar')),
    saving: isPending,
    save,
    cancel: goBack,
  }
}
