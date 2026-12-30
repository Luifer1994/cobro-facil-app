<script setup>
import { AppLocationPicker } from '@/components/map'
import { AppButton } from '@/components/ui/buttons'
import { AppCard } from '@/components/ui/display'
import { AppAlert } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputDocument, AppInputTel, AppPhotoUpload, AppSwitch } from '@/components/ui/inputs'
import { capitalize, country, documentName } from '@/lib/country'

// Los campos del cliente, para la pantalla de Clientes y para `ClientCreateModal` (al prestar). Lo de siempre a la
// vista (cédula, nombre, celular, dirección, foto y la casa); lo demás en "Más datos (opcional)", plegado.
// `plain`: dentro de un modal. `documentTaken`: el cliente que ya tiene esa cédula; su acción va en #taken-action.
// `extraOpen`: "Más datos" abre solo (al editar uno que ya los tiene, o con un error ahí).
defineProps({
  values: { type: Object, required: true },
  photos: { type: Array, default: () => [] },
  error: { type: Function, required: true },
  canBlock: Boolean,
  documentChecking: Boolean,
  documentTaken: { type: Object, default: null },
  plain: Boolean,
  locating: Boolean,
  locateError: { type: String, default: '' },
  extraOpen: Boolean,
})
const emit = defineEmits(['update', 'set-photo', 'remove-photo', 'clear-location', 'locate'])
</script>

<template>
  <AppCard :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'" :class="!plain && 'max-w-3xl'">
    <div class="flex flex-col gap-5">
      <!-- Lo necesario. -->
      <div class="grid gap-4 sm:grid-cols-2">
        <AppField :label="capitalize(documentName())" name="client-document" required :hint="documentChecking ? 'Revisando si ya está en tus clientes…' : undefined" :error="error('document_number')">
          <AppInputDocument id="client-document" :model-value="values.document_number" @update:model-value="emit('update', 'document_number', $event)" />
        </AppField>
        <AppField label="Nombre completo" name="client-name" required :error="error('name')">
          <AppInput id="client-name" :model-value="values.name" icon="icon-[solar--user-linear]" placeholder="María Fernanda Ospino" autocomplete="off" :autofocus="plain" @update:model-value="emit('update', 'name', $event)" />
        </AppField>
        <AppAlert v-if="documentTaken" tone="warning" :title="`${capitalize(documentName('ese'))} ya es de ${documentTaken.name}`" class="sm:col-span-2">
          Un cliente se registra una sola vez.
          <template v-if="$slots['taken-action']" #action><slot name="taken-action" /></template>
        </AppAlert>
        <AppField label="Celular" name="client-phone" hint="Para escribirle por WhatsApp o llamarlo." :error="error('phone')">
          <AppInputTel id="client-phone" :model-value="values.phone" @update:model-value="emit('update', 'phone', $event)" />
        </AppField>
        <AppField label="Dirección" name="client-address" :error="error('address')">
          <AppInput id="client-address" :model-value="values.address" icon="icon-[solar--map-point-linear]" :placeholder="country().code === 'CO' ? 'Cra 5 # 13-13' : 'Calle y número'" @update:model-value="emit('update', 'address', $event)" />
        </AppField>
      </div>

      <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <!-- Su foto (la que se ve en la ruta y en el crédito). -->
        <div v-for="slot in photos.filter((item) => item.field === 'photo')" :key="slot.field" class="flex flex-col gap-2">
          <AppPhotoUpload
            :model-value="slot.file"
            title="Foto del cliente"
            :icon="slot.icon"
            hint="Cámara o galería"
            :preview-url="slot.previewUrl"
            :invalid="!!slot.error"
            :error-text="slot.error"
            accept="image/png,image/jpeg,image/webp"
            @update:model-value="emit('set-photo', slot.field, $event)"
          />
          <AppButton v-if="slot.canRemove" type="button" label="Quitar" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="emit('remove-photo', slot.field)" />
        </div>

        <!-- La casa: con el GPS en un toque; el mapa solo para ajustar. -->
        <div class="flex min-w-0 flex-col gap-2">
          <span class="text-label font-semibold">Casa del cliente</span>
          <div v-if="values.location" class="flex items-center gap-3 rounded-xl bg-success-soft px-3 py-2.5 text-success">
            <span class="icon-[solar--map-point-wave-bold] size-5 shrink-0" aria-hidden="true" />
            <span class="min-w-0 flex-1 text-body-sm font-semibold">Marcada{{ values.location.accuracy ? ` · ±${values.location.accuracy} m` : '' }}</span>
            <AppButton type="button" label="Quitar" variant="ghost" size="sm" @click="emit('clear-location')" />
          </div>
          <AppButton
            v-else
            type="button"
            label="Marcar la casa aquí"
            icon="icon-[solar--map-point-add-linear]"
            variant="outline"
            :loading="locating"
            block
            @click="emit('locate')"
          />
          <span :class="['text-caption', locateError || error('location') ? 'font-semibold text-danger' : 'text-muted-foreground']">
            {{ locateError || error('location') || 'Así el cobrador llega y la ruta se ordena por cercanía.' }}
          </span>
          <details class="group" :open="!!error('location')">
            <summary class="cursor-pointer text-caption font-semibold text-primary marker:content-none">
              <span class="group-open:hidden">{{ values.location ? 'Ajustar en el mapa' : 'Marcarla en el mapa' }}</span>
              <span class="hidden group-open:inline">Ocultar el mapa</span>
            </summary>
            <div class="mt-2">
              <AppLocationPicker :model-value="values.location" @update:model-value="emit('update', 'location', $event)" />
            </div>
          </details>
        </div>
      </div>

      <!-- Lo opcional, plegado. -->
      <details class="group rounded-xl border border-border" :open="extraOpen">
        <summary class="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 marker:content-none">
          <span class="flex flex-col">
            <b class="text-body-sm">Más datos <span class="font-normal text-muted-foreground">(opcional)</span></b>
            <span class="text-caption text-muted-foreground">Barrio, oficio, referencia y fotos de {{ documentName() }}, casa y negocio</span>
          </span>
          <span class="icon-[solar--alt-arrow-down-linear] size-5 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div class="flex flex-col gap-4 border-t border-border px-4 py-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="Barrio" name="client-neighborhood" :error="error('neighborhood')">
              <AppInput id="client-neighborhood" :model-value="values.neighborhood" icon="icon-[solar--city-linear]" placeholder="Centro" @update:model-value="emit('update', 'neighborhood', $event)" />
            </AppField>
            <AppField label="Negocio u oficio" name="client-occupation" :error="error('occupation')">
              <AppInput id="client-occupation" :model-value="values.occupation" icon="icon-[solar--shop-linear]" placeholder="Venta de empanadas" @update:model-value="emit('update', 'occupation', $event)" />
            </AppField>
            <AppField label="Referencia" name="client-ref-name" hint="Alguien que lo conozca, por si no aparece." :error="error('reference_name')">
              <AppInput id="client-ref-name" :model-value="values.reference_name" icon="icon-[solar--users-group-rounded-linear]" placeholder="Yuranis Pérez" @update:model-value="emit('update', 'reference_name', $event)" />
            </AppField>
            <AppField label="Celular de la referencia" name="client-ref-phone" :error="error('reference_phone')">
              <AppInputTel id="client-ref-phone" :model-value="values.reference_phone" @update:model-value="emit('update', 'reference_phone', $event)" />
            </AppField>
          </div>
          <div class="grid grid-cols-3 gap-3">
            <div v-for="slot in photos.filter((item) => item.field !== 'photo')" :key="slot.field" class="flex min-w-0 flex-col gap-2">
              <AppPhotoUpload
                :model-value="slot.file"
                :title="slot.title"
                :icon="slot.icon"
                :preview-url="slot.previewUrl"
                :invalid="!!slot.error"
                :error-text="slot.error"
                accept="image/png,image/jpeg,image/webp"
                @update:model-value="emit('set-photo', slot.field, $event)"
              />
              <AppButton v-if="slot.canRemove" type="button" label="Quitar" variant="ghost" size="sm" class="self-start" @click="emit('remove-photo', slot.field)" />
            </div>
          </div>
          <AppSwitch v-if="canBlock" :model-value="values.is_blocked" name="client-blocked" label="Bloqueado: no se le puede prestar en ninguna ruta" @update:model-value="emit('update', 'is_blocked', $event)" />
        </div>
      </details>
    </div>
  </AppCard>
</template>
