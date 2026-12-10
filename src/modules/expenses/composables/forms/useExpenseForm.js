import { computed, ref, watch } from 'vue'
import { useGetExpenseCategories, useGetExpenses } from '@/modules/expenses/composables/queries'
import { useCreateExpense } from '@/modules/expenses/composables/mutations'
import { expenseIcon } from '@/modules/expenses/constants'
import { useCurrentPosition } from '@/composables/device'
import { useBackNavigation } from '@/composables/navigation'
import { useBusinessDay } from '@/sync/composables'
import { uuidv7 } from '@/sync/outbox'
import { money } from '@/lib/format'

/**
 * Registrar gasto (docs/design-system: gasto-nuevo): la categoría con su ícono, el valor con lo que queda del tope de
 * hoy, la foto del recibo (obligatoria si la categoría la pide) y una nota. Funciona sin señal. El id se arma al abrir:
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

  watch(categories, (rows) => {
    if (!categoryId.value && rows.length) categoryId.value = rows[0].id
  }, { immediate: true })

  const category = computed(() => categories.value.find((row) => row.id === categoryId.value) ?? null)
  const left = computed(() => summary.value?.categories.find((row) => row.id === categoryId.value)?.left ?? null)
  const blocker = computed(() => (category.value?.daily_cap != null && left.value !== null && amount.value > left.value
    ? `${category.value.name} tiene tope de ${money(category.value.daily_cap)} al día: ${left.value ? `te quedan ${money(left.value)}` : 'ya se usó todo'}.`
    : ''))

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
    error,
    canSave: computed(() => !!category.value && amount.value >= 100 && !blocker.value && (!category.value.requires_photo || !!evidence.value)),
    saving: isPending,
    save: () => create({
      id,
      categoryId: categoryId.value,
      amount: amount.value,
      note: note.value,
      evidence: evidence.value,
      position: position.value && !denied.value ? position.value : null,
    }),
    cancel: goBack,
  }
}
