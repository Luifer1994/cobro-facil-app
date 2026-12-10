import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetAllPaymentMethods, useGetPaymentMethodQrs } from '@/modules/paymentMethods/composables/queries'
import { useCreatePaymentMethod, useUpdatePaymentMethod } from '@/modules/paymentMethods/composables/mutations'
import { NEW_PAYMENT_METHOD_TYPES, PAYMENT_METHOD_TYPES } from '@/modules/paymentMethods/constants'
import { paymentMethodSchema } from '@/modules/paymentMethods/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

const emptyMethod = () => ({
  type: 'nequi', name: '', account_number: '', account_holder: '', breb_key: '',
  qr: null, remove_qr: false, require_proof: true, is_active: true,
})

/** Agregar y editar un medio de pago (la ruta trae `id` al editar). El detalle sale del listado: son pocos. */
export const usePaymentMethodForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { methods, isLoading } = useGetAllPaymentMethods()
  const method = computed(() => methods.value.find((item) => item.id === id.value) ?? null)
  const { qrUrls } = useGetPaymentMethodQrs(computed(() => (method.value ? [method.value] : [])))
  const { create, isPending: creating, errors: createErrors } = useCreatePaymentMethod()
  const { update, isPending: updating, errors: updateErrors } = useUpdatePaymentMethod()
  const form = useZodForm(paymentMethodSchema, emptyMethod)

  watch(method, (value) => {
    if (!value) return
    form.reset({
      type: value.type,
      name: value.name ?? '',
      account_number: value.account_number ?? '',
      account_holder: value.account_holder ?? '',
      breb_key: value.breb_key ?? '',
      qr: null,
      remove_qr: false,
      require_proof: value.require_proof,
      is_active: value.is_active,
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })
  watch(() => form.values.value.qr, (file) => { if (file) form.values.value.remove_qr = false })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const type = computed(() => form.values.value.type)
  const isCash = computed(() => type.value === 'cash')
  const typeLabel = computed(() => PAYMENT_METHOD_TYPES[type.value]?.label ?? 'Medio de pago')

  const save = () => form.submit((values) => {
    const { type: chosenType, ...rest } = values
    if (editing.value) update({ id: id.value, ...rest, remove_qr: rest.remove_qr && !rest.qr })
    else create({ type: chosenType, ...rest, remove_qr: undefined })
  })

  return {
    editing,
    isCash,
    loading: computed(() => editing.value && isLoading.value),
    notFound: computed(() => editing.value && !isLoading.value && !method.value),
    title: computed(() => (editing.value ? `Editar ${method.value?.name || typeLabel.value}` : 'Agregar medio de pago')),
    description: computed(() => (isCash.value
      ? 'El efectivo siempre está activo. Solo puedes pedir foto del recibo.'
      : 'La cuenta y el QR que el cobrador le muestra al cliente para que pague.')),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Agregar medio')),
    typeOptions: NEW_PAYMENT_METHOD_TYPES.map((key) => ({ value: key, ...PAYMENT_METHOD_TYPES[key] })),
    type: field('type'),
    showName: computed(() => type.value === 'other'),
    showBreb: computed(() => ['breb', 'bancolombia', 'other'].includes(type.value)),
    accountLabel: computed(() => (['nequi', 'daviplata'].includes(type.value) ? 'Número de celular' : 'Número o cuenta')),
    name: field('name'),
    accountNumber: field('account_number'),
    accountHolder: field('account_holder'),
    brebKey: field('breb_key'),
    qr: field('qr'),
    currentQrUrl: computed(() => (form.values.value.remove_qr ? null : qrUrls.value[id.value] ?? null)),
    canRemoveQr: computed(() => !!method.value?.has_qr && !form.values.value.remove_qr && !form.values.value.qr),
    removeQr: () => {
      form.values.value.qr = null
      form.values.value.remove_qr = true
    },
    requireProof: field('require_proof'),
    isActive: field('is_active'),
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
