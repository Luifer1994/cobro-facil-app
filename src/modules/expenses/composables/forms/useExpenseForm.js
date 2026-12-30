import { computed, ref, watch } from 'vue'
import { useGetExpenseCategories, useGetExpenses } from '@/modules/expenses/composables/queries'
import { useCreateExpense } from '@/modules/expenses/composables/mutations'
import { useGetActivePaymentMethods, useMethodSplitForm } from '@/modules/paymentMethods/composables'
import { expenseIcon } from '@/modules/expenses/constants'
import { useCurrentPosition } from '@/composables/device'
import { useBackNavigation } from '@/composables/navigation'
import { useBusinessDay } from '@/sync/composables'
import { uuidv7 } from '@/sync/outbox'
import { country } from '@/lib/country'
import { money } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

/**
 * Registrar gasto (docs/design-system: gasto-nuevo): la categoría con su ícono, el valor con lo que queda del tope de
 * hoy, con qué se pagó (uno o varios medios: solo el efectivo sale de la caja), la foto del recibo (obligatoria si la
 * categoría la pide) y una nota. Funciona sin señal. El id se arma al abrir:
 * dos toques en "Guardar" no lo duplican.
 */
export const useExpenseForm = () => {
  const { goBack } = useBackNavigation()
  const today = useBusinessDay()
  const { categories, isLoading } = useGetExpenseCategories(true)
  const { summary } = useGetExpenses(computed(() => ({ from: today.value, to: today.value })))
  const { create, isPending, errors } = useCreateExpense({ onSaved: () => goBack() })
  const { position, denied } = useCurrentPosition()
  const id = uuidv7()

  const categoryId = ref('')
  const amount = ref(0)
  const evidence = ref(null)
  const note = ref('')
  const { data: methods } = useGetActivePaymentMethods('spend')
  const split = useMethodSplitForm(() => methods.value ?? [], amount)

  watch(categories, (rows) => {
    if (!categoryId.value && rows.length) categoryId.value = rows[0].id
  }, { immediate: true })

  const category = computed(() => categories.value.find((row) => row.id === categoryId.value) ?? null)
  const left = computed(() => summary.value?.categories.find((row) => row.id === categoryId.value)?.left ?? null)
  const capBlocker = computed(() => (category.value?.daily_cap != null && left.value !== null && amount.value > left.value
    ? `${category.value.name} tiene tope de ${money(category.value.daily_cap)} al día: ${left.value ? `te quedan ${money(left.value)}` : 'ya se usó todo'}.`
    : ''))
  const blocker = computed(() => capBlocker.value || (amount.value > 0 ? split.splitError.value : ''))

  const error = (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : '')

  return {
    loading: isLoading,
    empty: computed(() => !isLoading.value && !categories.value.length),
    options: computed(() => categories.value.map((row) => ({ id: row.id, name: row.name, ...expenseIcon(row.icon), selected: row.id === categoryId.value }))),
    categoryId,
    amount,
    amountHint: computed(() => {
      if (!category.value || category.value.daily_cap == null) return 'Sin tope'
      return left.value === null ? `Tope ${money(category.value.daily_cap)}` : `Te quedan ${money(left.value)} de ${money(category.value.daily_cap)} hoy`
    }),
    photoRequired: computed(() => !!category.value?.requires_photo),
    evidence,
    note,
    blocker,
    capBlocker,
    error,
    methodId: split.methodId,
    methods: split.methods,
    parts: split.parts,
    canAddPart: split.canAddPart,
    addPart: split.addPart,
    removePart: split.removePart,
    partOptions: split.partOptions,
    mainLabel: split.mainLabel,
    // Sin cuentas propias: enlace para agregar su Nequi (el administrador también se la puede crear).
    addAccountTo: computed(() => (validatePermissions('cash-own') && !(split.methods.value ?? []).some((method) => method.own) ? { name: 'my-accounts' } : null)),
    canSave: computed(() => !!category.value && amount.value >= country().money.min_amount && !blocker.value && (!category.value.requires_photo || !!evidence.value)),
    saving: isPending,
    save: () => create({
      id,
      categoryId: categoryId.value,
      amount: amount.value,
      parts: split.payloadParts(),
      note: note.value,
      evidence: evidence.value,
      position: position.value && !denied.value ? position.value : null,
    }),
    cancel: goBack,
  }
}
