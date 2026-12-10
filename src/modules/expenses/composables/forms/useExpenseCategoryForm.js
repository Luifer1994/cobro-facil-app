import { computed, reactive, ref } from 'vue'
import { useSaveExpenseCategory } from '@/modules/expenses/composables/mutations'
import { EXPENSE_ICON_OPTIONS } from '@/modules/expenses/constants'

const blank = () => ({ id: null, name: '', icon: 'other', daily_cap: null, requires_photo: false, is_active: true })

/** Crear o editar una categoría de gasto (modal "Categorías"): nombre, ícono, tope diario y si pide foto. */
export const useExpenseCategoryForm = () => {
  const open = ref(false)
  const form = reactive(blank())
  const { save, isPending, errors } = useSaveExpenseCategory({ onSaved: () => { open.value = false } })

  return {
    categoryFormOpen: open,
    categoryForm: form,
    iconOptions: EXPENSE_ICON_OPTIONS,
    categoryError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    newCategory: () => {
      Object.assign(form, blank())
      open.value = true
    },
    editCategory: (category) => {
      Object.assign(form, blank(), { id: category.id, name: category.name, icon: category.icon, daily_cap: category.daily_cap, requires_photo: category.requires_photo, is_active: category.is_active })
      open.value = true
    },
    toggleCategory: (category) => save({ id: category.id, name: category.name, icon: category.icon, daily_cap: category.daily_cap, requires_photo: category.requires_photo, is_active: !category.is_active }),
    canSaveCategory: computed(() => form.name.trim().length > 1),
    savingCategory: isPending,
    saveCategory: () => save({ ...form, name: form.name.trim(), daily_cap: form.daily_cap || null }),
    closeCategoryForm: () => { open.value = false },
  }
}
