<script setup>
import { AppButton, AppButtonCancel, AppButtonSave } from '@/components/ui/buttons'
import { AppModal } from '@/components/ui/overlays'
import ClientFormFields from '@/modules/clients/components/ClientFormFields.vue'
import { useClientQuickForm } from '@/modules/clients/composables'

// Registrar un cliente sin salir del flujo que lo pide (el crédito). Emite `select` con el cliente
// recién creado o con el que ya tenía esa cédula.
const props = defineProps({
  documentNumber: { type: String, default: '' },
  submitLabel: { type: String, default: 'Registrar cliente' },
})
const emit = defineEmits(['select'])
const visible = defineModel('visible', { type: Boolean, default: false })

const {
  values, update, photos, setPhoto, removePhoto, clearLocation, error, canBlock,
  documentChecking, documentTaken, pickExisting, saving, save, close, locating, locateError, locateHere, extraOpen
} = useClientQuickForm({ visible, documentNumber: () => props.documentNumber, onSelect: (client) => emit('select', client) })
</script>

<template>
  <AppModal v-model:visible="visible" title="Registrar cliente" description="No está registrado: completa sus datos y sigues donde ibas." size="lg">
    <form id="client-create-modal" novalidate @submit.prevent="save">
      <ClientFormFields
        :values="values"
        :photos="photos"
        :error="error"
        :can-block="canBlock"
        :document-checking="documentChecking"
        :document-taken="documentTaken"
        plain
        @update="update"
        @set-photo="setPhoto"
        @remove-photo="removePhoto"
        :locating="locating"
        :locate-error="locateError"
        :extra-open="extraOpen"
        @clear-location="clearLocation"
        @locate="locateHere"
      >
        <template #taken-action>
          <AppButton type="button" label="Usar este cliente" size="sm" icon="icon-[solar--user-check-linear]" @click="pickExisting" />
        </template>
      </ClientFormFields>
    </form>
    <template #footer>
      <AppButtonCancel type="button" @click="close" />
      <AppButtonSave type="button" :label="submitLabel" :loading="saving" :disabled="!!documentTaken" @click="save" />
    </template>
  </AppModal>
</template>
