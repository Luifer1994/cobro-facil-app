import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetClientById } from '@/modules/clients/composables/queries'
import { useCreateClient, useUpdateClient } from '@/modules/clients/composables/mutations'
import { useClientLookup } from '@/modules/clients/composables/ui'
import { CLIENT_PHOTOS } from '@/modules/clients/constants'
import { clientSchema } from '@/modules/clients/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'
import { useNotify } from '@/composables/feedback'
import { documentNumber as formatDocument } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const TEXT_FIELDS = ['document_number', 'name', 'phone', 'occupation', 'address', 'neighborhood', 'reference_name', 'reference_phone']

const emptyClient = () => ({
  ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, ''])),
  location: null,
  ...Object.fromEntries(CLIENT_PHOTOS.flatMap(({ field }) => [[field, null], [`remove_${field}`, false]])),
  is_blocked: false,
})

// El API no recibe los null (toFormData los omite): un texto vacío es lo que borra un campo al editar.
const toPayload = ({ location, ...values }, editing) => {
  const payload = {
    ...values,
    latitude: location?.lat ?? '',
    longitude: location?.lng ?? '',
    location_accuracy: location?.accuracy ?? '',
  }
  if (!editing) CLIENT_PHOTOS.forEach(({ field }) => delete payload[`remove_${field}`])
  if (!validatePermissions('clients-block')) delete payload.is_blocked
  return payload
}

/**
 * Registrar y editar un cliente (la ruta trae `id` al editar). Al registrar, primero se busca la cédula:
 * si ya existe se abre ese cliente con sus datos; si no, se completa el formulario con la cédula puesta.
 */
export const useClientForm = () => {
  const route = useRoute()
  const router = useRouter()
  const notify = useNotify()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const forLoan = route.query.then === 'loan'
  const loanFor = (clientId) => ({ name: 'loans-create', query: { client: clientId } })
  const { client, isLoading } = useGetClientById(id)
  const { create, isPending: creating, errors: createErrors } = useCreateClient(forLoan ? { redirectTo: (_variables, created) => loanFor(created?.id) } : undefined)
  const { update, isPending: updating, errors: updateErrors } = useUpdateClient()
  const form = useZodForm(clientSchema, emptyClient)

  const lookup = useClientLookup({
    onFound: (found) => {
      if (forLoan) {
        router.replace(loanFor(found.id))
        return
      }
      notify.info('Ya está registrado', `${found.name} ya es cliente: revisa o actualiza sus datos.`)
      const target = validatePermissions('clients-update') ? 'clients-edit' : 'clients-show'
      router.replace({ name: target, params: { id: found.id } })
    },
    onMissing: (documentNumber) => form.reset({ ...emptyClient(), document_number: documentNumber }),
  })
  const changeDocument = () => lookup.reset()

  if (!editing.value && typeof route.query.document === 'string' && route.query.document) {
    lookup.documentNumber.value = route.query.document
    lookup.search()
  }

  watch(client, (value) => {
    if (!value) return
    form.reset({
      ...emptyClient(),
      ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, value[key] ?? ''])),
      location: value.latitude !== null ? { lat: value.latitude, lng: value.longitude, accuracy: value.location_accuracy } : null,
      is_blocked: value.is_blocked,
    })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => {
    const errors = { ...fromCreate, ...fromUpdate }
    if (errors.latitude || errors.longitude) errors.location = errors.latitude ?? errors.longitude
    form.apiErrors.value = errors
  }, { deep: true })
  CLIENT_PHOTOS.forEach(({ field: key }) => {
    watch(() => form.values.value[key], (file) => { if (file) form.values.value[`remove_${key}`] = false })
  })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const savedUrl = (key) => client.value?.[`${key}_url`] ?? null
  const photos = computed(() => CLIENT_PHOTOS.map((slot) => ({
    ...slot,
    file: form.values.value[slot.field],
    previewUrl: form.values.value[`remove_${slot.field}`] ? null : savedUrl(slot.field),
    canRemove: !!savedUrl(slot.field) && !form.values.value[`remove_${slot.field}`] && !form.values.value[slot.field],
    error: form.fieldError(slot.field) || '',
  })))
  const setPhoto = (key, file) => { form.values.value[key] = file }
  const removePhoto = (key) => {
    form.values.value[key] = null
    form.values.value[`remove_${key}`] = true
  }

  const save = () => form.submit((values) => {
    const payload = toPayload(values, editing.value)
    if (editing.value) update({ id: id.value, ...payload })
    else create(payload)
  })

  return {
    loading: computed(() => editing.value && isLoading.value),
    notFound: computed(() => editing.value && !isLoading.value && !client.value),
    searchingDocument: computed(() => !editing.value && lookup.status.value !== 'missing'),
    lookupDocument: lookup.documentNumber,
    lookupSearching: lookup.searching,
    lookupError: lookup.error,
    searchDocument: lookup.search,
    newDocumentLabel: computed(() => formatDocument(form.values.value.document_number, 'CC')),
    changeDocument,
    editing,
    title: computed(() => (editing.value ? `Editar ${client.value?.name ?? 'cliente'}` : 'Nuevo cliente')),
    description: computed(() => {
      if (editing.value) return 'Corrige sus datos, el pin de la casa o sus fotos.'
      return lookup.status.value === 'missing' ? 'No está registrado: completa sus datos.' : 'Empieza por la cédula: si ya existe, traemos sus datos.'
    }),
    submitLabel: computed(() => {
      if (editing.value) return 'Guardar cambios'
      return forLoan ? 'Registrar y seguir al crédito' : 'Registrar cliente'
    }),
    documentNumber: field('document_number'),
    name: field('name'),
    phone: field('phone'),
    occupation: field('occupation'),
    address: field('address'),
    neighborhood: field('neighborhood'),
    referenceName: field('reference_name'),
    referencePhone: field('reference_phone'),
    location: field('location'),
    isBlocked: field('is_blocked'),
    clearLocation: () => { form.values.value.location = null },
    photos,
    setPhoto,
    removePhoto,
    canBlock: computed(() => validatePermissions('clients-block')),
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
