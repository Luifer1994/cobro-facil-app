import { computed, toValue, watch } from 'vue'
import { useCreateClient } from '@/modules/clients/composables/mutations'
import { useClientDocumentCheck } from '@/modules/clients/composables/ui'
import { useClientDataForm } from '@/modules/clients/composables/forms/useClientDataForm'

/**
 * Registrar un cliente sin salir del flujo que lo pide (el crédito): al abrir trae la cédula buscada,
 * si la corrigen se revisa de nuevo y, si ya existe, se puede usar ese cliente. Al guardar o al usar el
 * existente llama a `onSelect(cliente)` y se cierra.
 */
export const useClientQuickForm = ({ visible, documentNumber, onSelect }) => {
  const fields = useClientDataForm()
  const documentCheck = useClientDocumentCheck(computed(() => fields.values.value.document_number))

  const close = () => { visible.value = false }
  const select = (client) => {
    close()
    onSelect(client)
  }

  const { create, isPending, errors } = useCreateClient({ redirectTo: null, onSaved: (client) => { if (client) select(client) } })

  watch(visible, (open) => { if (open) fields.start(toValue(documentNumber) ?? '') }, { immediate: true })
  watch(errors, (value) => fields.setApiErrors(value), { deep: true })

  return {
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
    pickExisting: () => { if (documentCheck.existing.value) select(documentCheck.existing.value) },
    saving: isPending,
    save: () => {
      if (documentCheck.existing.value) return
      fields.form.submit((values) => create(fields.payload(values)))
    },
    close,
  }
}
