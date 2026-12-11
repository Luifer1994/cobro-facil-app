import { computed, toValue } from 'vue'
import { LOAN_CHARGE_TYPES, MAX_DELIVERY_PARTS, MAX_LOAN_CHARGES } from '@/modules/loans/constants'
import { useEditableList } from '@/composables/data'
import { money } from '@/lib/format'
import { loanCharges } from '@/lib/loan'

/**
 * Cargos y entrega del dinero para nuevo crédito y renovar.
 * - Cargos: arrancan con los del negocio; solo quien tiene `loans-charges-edit` los cambia (si no, el API usa los del negocio).
 * - Entrega: uno o varios medios. La primera parte es lo que falta para completar lo que se entrega.
 * `form`: useZodForm con `charges` y `disbursements` · `summary`: el de useLoanPlan.
 */
export const useLoanDelivery = (form, context, summary) => {
  const listOf = (key) => computed({
    get: () => form.values.value[key] ?? [],
    set: (value) => { form.values.value[key] = value },
  })
  const charges = listOf('charges')
  const parts = listOf('disbursements')
  const chargeList = useEditableList(charges)
  const partList = useEditableList(parts)

  const methods = computed(() => toValue(context)?.payment_methods ?? [])
  const canEditCharges = computed(() => !!toValue(context)?.lender?.can_edit_charges)
  const delivered = computed(() => summary.value?.delivered ?? 0)
  const firstAmount = computed(() => delivered.value - parts.value.slice(1).reduce((sum, part) => sum + (Number(part.amount) || 0), 0))
  const unusedMethod = () => methods.value.find((method) => !parts.value.some((part) => part.payment_method_id === method.id))?.id ?? ''

  const deliveryError = computed(() => {
    const ids = parts.value.map((part) => part.payment_method_id).filter(Boolean)
    if (new Set(ids).size !== ids.length) return 'No repitas el mismo medio: suma los valores.'
    if (parts.value.length > 1 && firstAmount.value < 0) return `Las otras partes suman más de lo que entregas (${money(delivered.value)}).`
    return form.groupError('disbursements') || ''
  })

  return {
    chargeItems: computed(() => charges.value.map((charge) => ({
      ...charge,
      amountLabel: money(loanCharges([charge], form.values.value.amount ?? 0)[0]?.amount ?? 0),
    }))),
    chargeTypeOptions: LOAN_CHARGE_TYPES,
    canEditCharges,
    canAddCharge: computed(() => canEditCharges.value && charges.value.length < MAX_LOAN_CHARGES),
    chargesError: computed(() => form.groupError('charges') || ''),
    addCharge: () => chargeList.add({ name: '', type: 'percent', value: null }),
    removeCharge: chargeList.remove,
    updateCharge: chargeList.update,
    deliveryRows: computed(() => parts.value.map((part, index) => (index === 0 ? { ...part, amount: Math.max(0, firstAmount.value), auto: true } : { ...part, auto: false }))),
    methodOptions: computed(() => methods.value.map((method) => ({ label: method.kind === 'personal' ? `Mi ${method.name}` : method.name, value: method.id }))),
    canSplit: computed(() => delivered.value > 0 && parts.value.length < Math.min(MAX_DELIVERY_PARTS, methods.value.length)),
    addPart: () => partList.add({ payment_method_id: unusedMethod(), amount: 0 }),
    removePart: partList.remove,
    updatePart: partList.update,
    deliveryError,
    /** Valores de arranque: los cargos del negocio y todo en efectivo (el medio del sistema). */
    defaults: (settings) => ({
      charges: (settings?.loan_charges ?? []).map((charge) => ({ ...charge })),
      disbursements: [{ payment_method_id: (methods.value.find((method) => method.is_system) ?? methods.value[0])?.id ?? '', amount: 0 }],
    }),
    /** Lo que viaja al API: la primera parte completa lo entregado; sin permiso no se mandan cargos. */
    payload: (values) => {
      const { charges: ownCharges, disbursements, ...rest } = values
      const fixed = disbursements.map((part, index) => ({ ...part, amount: index === 0 ? firstAmount.value : part.amount }))
      return {
        ...rest,
        every_days: rest.frequency === 'cada' ? rest.every_days : null,
        disbursements: fixed.filter((part) => part.amount > 0),
        ...(canEditCharges.value && { charges: ownCharges }),
      }
    },
  }
}
