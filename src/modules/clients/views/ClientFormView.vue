<script setup>
import { AppButton, AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { ClientDocumentLookup, ClientFormFields } from '@/modules/clients/components'
import { useClientForm } from '@/modules/clients/composables'

const {
  loading, notFound, searchingDocument, lookupDocument, lookupSearching, lookupError, searchDocument, title, description, submitLabel,
  values, update, photos, setPhoto, removePhoto, clearLocation, error, canBlock, documentChecking, documentTaken, documentTakenAction,
  saving, save, cancel, locating, locateError, locateHere, extraOpen
} = useClientForm()
</script>

<template>
  <AppPageHeader eyebrow="Clientes" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este cliente" description="Puede que lo hayan quitado. Vuelve al listado." />

  <AppCard v-else-if="searchingDocument" class="max-w-xl">
    <ClientDocumentLookup v-model="lookupDocument" :searching="lookupSearching" :error="lookupError" @search="searchDocument" />
  </AppCard>

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <ClientFormFields
      :values="values"
      :photos="photos"
      :error="error"
      :can-block="canBlock"
      :document-checking="documentChecking"
      :document-taken="documentTaken"
      @update="update"
      @set-photo="setPhoto"
      @remove-photo="removePhoto"
      :locating="locating"
      :locate-error="locateError"
      :extra-open="extraOpen"
      @clear-location="clearLocation"
      @locate="locateHere"
    >
      <template v-if="documentTakenAction" #taken-action>
        <AppButton type="button" :label="documentTakenAction.label" size="sm" :to="documentTakenAction.to" icon="icon-[solar--user-id-linear]" />
      </template>
    </ClientFormFields>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" :disabled="!!documentTaken" />
    </AppButtonGroup>
  </form>
</template>
