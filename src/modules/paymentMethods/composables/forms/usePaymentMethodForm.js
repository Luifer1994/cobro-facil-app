import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentMethodById } from '@/modules/paymentMethods/composables/queries'
import { useCreatePaymentMethod, useUpdatePaymentMethod } from '@/modules/paymentMethods/composables/mutations'
import { paymentMethodSchema } from '@/modules/paymentMethods/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { useGetCollectorOptions } from '@/modules/users/composables'

const emptyMethod = () => ({
  name: '', account_number: '', account_holder: '',
  logo: null, remove_logo: false, qr: null, remove_qr: false,
  require_proof: true, is_active: true,
  kind: 'business', owner_id: null, restrict_users: false, user_ids: [],
})

/** Agregar y editar un medio de pago (la ruta trae `id` al editar). Los del sistema (el efectivo) no se editan. */
export const usePaymentMethodForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { paymentMethod, isLoading } = useGetPaymentMethodById(id)
  const { create, isPending: creating, errors: createErrors } = useCreatePaymentMethod()
  const { update, isPending: updating, errors: updateErrors } = useUpdatePaymentMethod()
  const form = useZodForm(paymentMethodSchema, emptyMethod)
  const { options: people } = useGetCollectorOptions()

  watch(paymentMethod, (value) => {
    if (!value) return
    form.reset({
      ...emptyMethod(),
      name: value.name ?? '',
      account_number: value.account_number ?? '',
      account_holder: value.account_holder ?? '',
      require_proof: value.require_proof,
      is_active: value.is_active,
      kind: value.owner_id ? 'personal' : 'business',
      owner_id: value.owner_id ?? null,
      restrict_users: !value.owner_id && (value.user_ids?.length ?? 0) > 0,
      user_ids: value.user_ids ?? [],
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })
  watch(() => form.values.value.logo, (file) => { if (file) form.values.value.remove_logo = false })
  watch(() => form.values.value.qr, (file) => { if (file) form.values.value.remove_qr = false })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const savedUrl = (image) => paymentMethod.value?.[`${image}_url`] ?? null
  const currentUrl = (image) => computed(() => (form.values.value[`remove_${image}`] ? null : savedUrl(image)))
  const canRemove = (image) => computed(() => !!savedUrl(image) && !form.values.value[`remove_${image}`] && !form.values.value[image])
  const remove = (image) => () => {
    form.values.value[image] = null
    form.values.value[`remove_${image}`] = true
  }

  // Del negocio: sin dueño ('' para quitarlo al editar). Personal: sin personas asignadas (es solo de su dueño).
  const payload = ({ kind, owner_id: ownerId, restrict_users: restrict, user_ids: userIds, ...values }) => ({
    ...values,
    owner_id: kind === 'personal' ? ownerId : '',
    restrict_users: kind === 'business' && restrict,
    user_ids: kind === 'business' && restrict ? userIds : [],
  })
  const save = () => form.submit((values) => {
    if (editing.value) update({ id: id.value, ...payload(values) })
    else create({ ...payload(values), remove_logo: undefined, remove_qr: undefined })
  })

  const locked = computed(() => !!paymentMethod.value?.is_system)

  return {
    loading: computed(() => editing.value && isLoading.value),
    notFound: computed(() => editing.value && !isLoading.value && !paymentMethod.value),
    locked,
    title: computed(() => {
      if (!editing.value) return 'Agregar medio de pago'
      return locked.value ? paymentMethod.value.name : `Editar ${paymentMethod.value?.name ?? 'medio de pago'}`
    }),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Agregar medio')),
    name: field('name'),
    accountNumber: field('account_number'),
    accountHolder: field('account_holder'),
    logo: field('logo'),
    currentLogoUrl: currentUrl('logo'),
    canRemoveLogo: canRemove('logo'),
    removeLogo: remove('logo'),
    qr: field('qr'),
    currentQrUrl: currentUrl('qr'),
    canRemoveQr: canRemove('qr'),
    removeQr: remove('qr'),
    requireProof: field('require_proof'),
    isActive: field('is_active'),
    kind: field('kind'),
    ownerId: field('owner_id'),
    restrictUsers: field('restrict_users'),
    userIds: field('user_ids'),
    kindOptions: [
      { label: 'Del negocio', value: 'business' },
      { label: 'Cuenta de una persona', value: 'personal' },
    ],
    people,
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
