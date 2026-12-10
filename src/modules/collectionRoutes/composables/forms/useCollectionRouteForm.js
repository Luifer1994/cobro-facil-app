import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetCollectionRouteById } from '@/modules/collectionRoutes/composables/queries'
import { useCreateCollectionRoute, useUpdateCollectionRoute } from '@/modules/collectionRoutes/composables/mutations'
import { useGetCollectorOptions } from '@/modules/users/composables/queries'
import { ROUTE_COLORS } from '@/modules/collectionRoutes/constants'
import { collectionRouteSchema } from '@/modules/collectionRoutes/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

const emptyRoute = () => ({ name: '', color: 'emerald', daily_goal: null, loan_limit: null, is_active: true, user_ids: [] })

/** Crear y editar una ruta de cobro (la ruta del navegador trae `id` al editar): color, meta, tope y cobradores. */
export const useCollectionRouteForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { collectionRoute, isLoading } = useGetCollectionRouteById(id)
  const { options: collectorOptions } = useGetCollectorOptions()
  const { create, isPending: creating, errors: createErrors } = useCreateCollectionRoute()
  const { update, isPending: updating, errors: updateErrors } = useUpdateCollectionRoute()
  const form = useZodForm(collectionRouteSchema, emptyRoute)

  watch(collectionRoute, (value) => {
    if (!value) return
    form.reset({
      name: value.name,
      color: value.color,
      daily_goal: value.daily_goal,
      loan_limit: value.loan_limit,
      is_active: value.is_active,
      user_ids: (value.collectors ?? []).map((user) => user.id),
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const save = () => form.submit((values) => {
    if (editing.value) update({ id: id.value, ...values })
    else create(values)
  })

  return {
    loading: computed(() => editing.value && isLoading.value),
    title: computed(() => (editing.value ? 'Editar ruta' : 'Nueva ruta')),
    description: computed(() => (editing.value ? 'Cambia su meta, sus cobradores o desactívala.' : 'Un grupo de clientes por zona que recorre uno o más cobradores.')),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Crear ruta')),
    name: field('name'),
    color: field('color'),
    dailyGoal: field('daily_goal'),
    loanLimit: field('loan_limit'),
    isActive: field('is_active'),
    userIds: field('user_ids'),
    colorOptions: ROUTE_COLORS,
    collectorOptions,
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
