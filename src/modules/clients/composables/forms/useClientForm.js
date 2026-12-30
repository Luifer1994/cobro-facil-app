import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGetClientById } from '@/modules/clients/composables/queries'
import { useCreateClient, useUpdateClient } from '@/modules/clients/composables/mutations'
import { useClientDocumentCheck, useClientLookup } from '@/modules/clients/composables/ui'
import { useClientDataForm } from '@/modules/clients/composables/forms/useClientDataForm'
import { useBackNavigation } from '@/composables/navigation'
import { useNotify } from '@/composables/feedback'
import { validatePermissions } from '@/plugins/permissions'
import { documentName } from '@/lib/country'

const existingTo = (found) => ({ name: validatePermissions('clients-update') ? 'clients-edit' : 'clients-show', params: { id: found.id } })

/**
 * Registrar y editar un cliente en el módulo Clientes (la ruta trae `id` al editar). Al registrar, primero se busca
 * la cédula: si ya existe se abre ese cliente; si no, se completa el formulario con la cédula puesta (se puede
 * corregir y se vuelve a revisar). Desde un crédito se usa `ClientCreateModal`, sin salir del crédito.
 */
export const useClientForm = () => {
  const route = useRoute()
  const router = useRouter()
  const notify = useNotify()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { client, isLoading } = useGetClientById(id)
  const { create, isPending: creating, errors: createErrors } = useCreateClient()
  const { update, isPending: updating, errors: updateErrors } = useUpdateClient()
  const fields = useClientDataForm(client)
  const documentCheck = useClientDocumentCheck(computed(() => fields.values.value.document_number), { ignoreId: id })

  const lookup = useClientLookup({
    onFound: (found) => {
      notify.info('Ya está registrado', `${found.name} ya es cliente: revisa o actualiza sus datos.`)
      router.replace(existingTo(found))
    },
    onMissing: fields.start,
  })

  if (!editing.value && typeof route.query.document === 'string' && route.query.document) {
    lookup.documentNumber.value = route.query.document
    lookup.search()
  }

  watch(client, (value) => { if (value) fields.fill(value) }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => fields.setApiErrors({ ...fromCreate, ...fromUpdate }), { deep: true })

  const save = () => {
    if (documentCheck.existing.value) return
    fields.form.submit((values) => {
      const payload = fields.payload(values, editing.value)
      if (editing.value) update({ id: id.value, ...payload })
      else create(payload)
    })
  }

  return {
    loading: computed(() => editing.value && isLoading.value),
    notFound: computed(() => editing.value && !isLoading.value && !client.value),
    searchingDocument: computed(() => !editing.value && lookup.status.value !== 'missing'),
    lookupDocument: lookup.documentNumber,
    lookupSearching: lookup.searching,
    lookupError: lookup.error,
    searchDocument: lookup.search,
    title: computed(() => (editing.value ? `Editar ${client.value?.name ?? 'cliente'}` : 'Nuevo cliente')),
    description: computed(() => {
      if (editing.value) return 'Corrige sus datos, el pin de la casa o sus fotos.'
      if (lookup.status.value === 'missing' && lookup.checkedOffline.value) return `Sin señal: regístralo ya. Al subir se revisa que ${documentName('el')} no se repita.`
      return lookup.status.value === 'missing' ? 'No está registrado: completa sus datos.' : `Empieza por ${documentName('el')}: si ya existe, traemos sus datos.`
    }),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Registrar cliente')),
    values: fields.values,
    update: fields.update,
    photos: fields.photos,
    setPhoto: fields.setPhoto,
    removePhoto: fields.removePhoto,
    clearLocation: fields.clearLocation,
    locating: fields.locating,
    locateError: fields.locateError,
    locateHere: fields.locateHere,
    extraOpen: fields.extraOpen,
    error: fields.error,
    canBlock: fields.canBlock,
    documentChecking: documentCheck.checking,
    documentTaken: documentCheck.existing,
    documentTakenAction: computed(() => (documentCheck.existing.value
      ? { label: validatePermissions('clients-update') ? 'Abrir para editar' : 'Ver cliente', to: existingTo(documentCheck.existing.value) }
      : null)),
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
