import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentMethodById, useGetPaymentMethodImages } from '@/modules/paymentMethods/composables/queries'
import { useCreatePaymentMethod, useUpdatePaymentMethod } from '@/modules/paymentMethods/composables/mutations'
import { paymentMethodSchema } from '@/modules/paymentMethods/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

const emptyMethod = () => ({
  name: '', account_number: '', account_holder: '',
  logo: null, remove_logo: false, qr: null, remove_qr: false,
  require_proof: true, is_active: true,
})

/** Agregar y editar un medio de pago (la ruta trae `id` al editar). Los del sistema (el efectivo) no se editan. */
export const usePaymentMethodForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { paymentMethod, isLoading } = useGetPaymentMethodById(id)
  const current = computed(() => (paymentMethod.value ? [paymentMethod.value] : []))
  const { imageUrls: logoUrls } = useGetPaymentMethodImages(current, 'logo')
  const { imageUrls: qrUrls } = useGetPaymentMethodImages(current, 'qr')
  const { create, isPending: creating, errors: createErrors } = useCreatePaymentMethod()
  const { update, isPending: updating, errors: updateErrors } = useUpdatePaymentMethod()
  const form = useZodForm(paymentMethodSchema, emptyMethod)

  watch(paymentMethod, (value) => {
    if (!value) return
    form.reset({
      ...emptyMethod(),
      name: value.name ?? '',
      account_number: value.account_number ?? '',
      account_holder: value.account_holder ?? '',
      require_proof: value.require_proof,
      is_active: value.is_active,
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })
  watch(() => form.values.value.logo, (file) => { if (file) form.values.value.remove_logo = false })
  watch(() => form.values.value.qr, (file) => { if (file) form.values.value.remove_qr = false })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const currentUrl = (image, urls) => computed(() => (form.values.value[`remove_${image}`] ? null : urls.value[id.value] ?? null))
  const canRemove = (image) => computed(() => !!paymentMethod.value?.[`has_${image}`] && !form.values.value[`remove_${image}`] && !form.values.value[image])
  const remove = (image) => () => {
    form.values.value[image] = null
    form.values.value[`remove_${image}`] = true
  }

  const save = () => form.submit((values) => {
    if (editing.value) update({ id: id.value, ...values })
    else create({ ...values, remove_logo: undefined, remove_qr: undefined })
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
    currentLogoUrl: currentUrl('logo', logoUrls),
    canRemoveLogo: canRemove('logo'),
    removeLogo: remove('logo'),
    qr: field('qr'),
    currentQrUrl: currentUrl('qr', qrUrls),
    canRemoveQr: canRemove('qr'),
    removeQr: remove('qr'),
    requireProof: field('require_proof'),
    isActive: field('is_active'),
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
