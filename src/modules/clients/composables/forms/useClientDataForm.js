import { computed, ref } from 'vue'
import { CLIENT_PHOTOS, clientPhotoTitle } from '@/modules/clients/constants'
import { clientSchema } from '@/modules/clients/validations'
import { useZodForm } from '@/lib/validation'
import { validatePermissions } from '@/plugins/permissions'
import { getDevicePosition } from '@/lib/native'

const TEXT_FIELDS = ['document_number', 'name', 'phone', 'occupation', 'address', 'neighborhood', 'reference_name', 'reference_phone']
/** Lo que va en "Más datos (opcional)": se abre solo si ya tiene algo o hay un error ahí. */
const EXTRA_FIELDS = ['occupation', 'neighborhood', 'reference_name', 'reference_phone', 'document_photo', 'house_photo', 'business_photo']

const emptyClient = () => ({
  ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, ''])),
  location: null,
  ...Object.fromEntries(CLIENT_PHOTOS.flatMap(({ field }) => [[field, null], [`remove_${field}`, false]])),
  is_blocked: false,
})

/**
 * Los datos del cliente que comparten la pantalla de Clientes y el modal del crédito: el formulario,
 * las fotos y los errores listos para `ClientFormFields`. `client` es el guardado (al editar) para las fotos.
 */
export const useClientDataForm = (client = ref(null)) => {
  const form = useZodForm(clientSchema, emptyClient)
  const locating = ref(false)
  const locateError = ref('')

  // "Estoy en la casa": el pin con el GPS del celular (casi siempre se registra al cliente en su casa).
  const locateHere = async () => {
    locating.value = true
    locateError.value = ''
    try {
      const { coords } = await getDevicePosition({ enableHighAccuracy: true, timeout: 12_000 })
      form.values.value.location = { lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy) }
    } catch {
      locateError.value = 'No pudimos leer el GPS. Activa la ubicación o marca la casa en el mapa.'
    } finally {
      locating.value = false
    }
  }

  const savedUrl = (key) => client.value?.[`${key}_url`] ?? null

  const start = (documentNumber = '') => form.reset({ ...emptyClient(), document_number: documentNumber })

  const fill = (value) => form.reset({
    ...emptyClient(),
    ...Object.fromEntries(TEXT_FIELDS.map((key) => [key, value[key] ?? ''])),
    location: value.latitude !== null ? { lat: value.latitude, lng: value.longitude, accuracy: value.location_accuracy } : null,
    is_blocked: value.is_blocked,
  })

  // El API no recibe los null (toFormData los omite): un texto vacío es lo que borra un campo al editar.
  const payload = ({ location, ...values }, editing = false) => {
    const body = {
      ...values,
      latitude: location?.lat ?? '',
      longitude: location?.lng ?? '',
      location_accuracy: location?.accuracy ?? '',
    }
    if (!editing) CLIENT_PHOTOS.forEach(({ field }) => delete body[`remove_${field}`])
    if (!validatePermissions('clients-block')) delete body.is_blocked
    return body
  }

  const setApiErrors = (errors) => {
    const mapped = { ...errors }
    if (mapped.latitude || mapped.longitude) mapped.location = mapped.latitude ?? mapped.longitude
    form.apiErrors.value = mapped
  }

  return {
    form,
    values: form.values,
    update: (key, value) => { form.values.value[key] = value },
    photos: computed(() => CLIENT_PHOTOS.map((slot) => ({
      ...slot,
      title: clientPhotoTitle(slot),
      file: form.values.value[slot.field],
      previewUrl: form.values.value[`remove_${slot.field}`] ? null : savedUrl(slot.field),
      canRemove: !!savedUrl(slot.field) && !form.values.value[`remove_${slot.field}`] && !form.values.value[slot.field],
      error: form.fieldError(slot.field) || '',
    }))),
    setPhoto: (key, file) => {
      form.values.value[key] = file
      if (file) form.values.value[`remove_${key}`] = false
    },
    removePhoto: (key) => {
      form.values.value[key] = null
      form.values.value[`remove_${key}`] = true
    },
    clearLocation: () => { form.values.value.location = null },
    locating,
    locateError,
    locateHere,
    extraOpen: computed(() => EXTRA_FIELDS.some((key) => !!form.values.value[key] || !!savedUrl(key) || !!form.fieldError(key))),
    error: (key) => form.fieldError(key) || '',
    canBlock: computed(() => validatePermissions('clients-block')),
    start,
    fill,
    payload,
    setApiErrors,
  }
}
