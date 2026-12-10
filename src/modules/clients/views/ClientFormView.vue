<script setup>
import { AppLocationPicker } from '@/components/map'
import { AppButton, AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputDocument, AppInputTel, AppPhotoUpload, AppSwitch } from '@/components/ui/inputs'
import { ClientDocumentLookup } from '@/modules/clients/components'
import { useClientForm } from '@/modules/clients/composables'

const {
  loading, notFound, searchingDocument, lookupDocument, lookupSearching, lookupError, searchDocument, newDocumentLabel, changeDocument,
  editing, title, description, submitLabel, documentNumber, name, phone, occupation, address, neighborhood, referenceName, referencePhone,
  location, clearLocation, isBlocked, photos, setPhoto, removePhoto, canBlock, error, saving, save, cancel,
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
    <AppAlert v-if="!editing" tone="info" :title="`La cédula ${newDocumentLabel} no está registrada`">
      Completa sus datos para crearlo.
      <template #action>
        <AppButton type="button" label="Cambiar cédula" variant="ghost" size="sm" @click="changeDocument" />
      </template>
    </AppAlert>

    <div class="grid gap-4 xl:grid-cols-2">
      <div class="flex flex-col gap-4">
        <AppCard title="Cliente" subtitle="La cédula no se repite: un cliente es uno solo en todo el negocio.">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField v-if="editing" label="Cédula" name="client-document" required :error="error('document_number')">
              <AppInputDocument id="client-document" v-model="documentNumber" />
            </AppField>
            <AppField label="Nombre completo" name="client-name" required :error="error('name')">
              <AppInput id="client-name" v-model="name" icon="icon-[solar--user-linear]" placeholder="María Fernanda Ospino" autocomplete="off" />
            </AppField>
            <AppField label="Celular" name="client-phone" hint="Para escribirle por WhatsApp o llamarlo." :error="error('phone')">
              <AppInputTel id="client-phone" v-model="phone" />
            </AppField>
            <AppField label="Negocio u oficio" name="client-occupation" :error="error('occupation')">
              <AppInput id="client-occupation" v-model="occupation" icon="icon-[solar--shop-linear]" placeholder="Venta de empanadas" />
            </AppField>
          </div>
        </AppCard>

        <AppCard title="Referencia" subtitle="Opcional. Alguien que lo conozca, por si no aparece.">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="Nombre" name="client-ref-name" :error="error('reference_name')">
              <AppInput id="client-ref-name" v-model="referenceName" icon="icon-[solar--users-group-rounded-linear]" placeholder="Yuranis Pérez" />
            </AppField>
            <AppField label="Celular" name="client-ref-phone" :error="error('reference_phone')">
              <AppInputTel id="client-ref-phone" v-model="referencePhone" />
            </AppField>
          </div>
        </AppCard>

        <AppCard title="Fotos" subtitle="Opcionales. Con el celular se toman con la cámara.">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div v-for="slot in photos" :key="slot.field" class="flex flex-col gap-2">
              <AppPhotoUpload
                :model-value="slot.file"
                :title="slot.title"
                :icon="slot.icon"
                hint="Hasta 6 MB"
                :preview-url="slot.previewUrl"
                :invalid="!!slot.error"
                :error-text="slot.error"
                accept="image/png,image/jpeg,image/webp"
                capture="environment"
                @update:model-value="setPhoto(slot.field, $event)"
              />
              <AppButton v-if="slot.canRemove" type="button" label="Quitar" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="removePhoto(slot.field)" />
            </div>
          </div>
        </AppCard>
      </div>

      <div class="flex flex-col gap-4">
        <AppCard title="Dónde vive" subtitle="La dirección y el pin en la casa: así el cobrador llega y se ordena la ruta.">
          <div class="flex flex-col gap-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <AppField label="Dirección" name="client-address" :error="error('address')">
                <AppInput id="client-address" v-model="address" icon="icon-[solar--map-point-linear]" placeholder="Cra 5 # 13-13" />
              </AppField>
              <AppField label="Barrio" name="client-neighborhood" :error="error('neighborhood')">
                <AppInput id="client-neighborhood" v-model="neighborhood" icon="icon-[solar--city-linear]" placeholder="Centro" />
              </AppField>
            </div>
            <AppField label="Pin de la casa" name="client-location" hint="Arrastra el pin hasta la puerta si quedó corrido." :error="error('location')">
              <AppLocationPicker v-model="location" />
            </AppField>
            <AppButton v-if="location" type="button" label="Quitar el pin" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="clearLocation" />
          </div>
        </AppCard>

        <AppCard v-if="canBlock" title="Bloqueo">
          <AppSwitch v-model="isBlocked" name="client-blocked" label="Bloqueado: no se le puede prestar en ninguna ruta" />
        </AppCard>
      </div>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
