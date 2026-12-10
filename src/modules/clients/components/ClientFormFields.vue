<script setup>
import { AppLocationPicker } from '@/components/map'
import { AppButton } from '@/components/ui/buttons'
import { AppCard } from '@/components/ui/display'
import { AppAlert } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputDocument, AppInputTel, AppPhotoUpload, AppSwitch } from '@/components/ui/inputs'

// Los campos del cliente, para la pantalla de Clientes y para `ClientCreateModal`. `plain` los apila en una
// columna (dentro de un modal). `documentTaken`: el cliente que ya tiene esa cédula; su acción va en #taken-action.
defineProps({
  values: { type: Object, required: true },
  photos: { type: Array, default: () => [] },
  error: { type: Function, required: true },
  canBlock: Boolean,
  documentChecking: Boolean,
  documentTaken: { type: Object, default: null },
  plain: Boolean,
})
const emit = defineEmits(['update', 'set-photo', 'remove-photo', 'clear-location'])
</script>

<template>
  <div :class="['grid gap-4', !plain && 'xl:grid-cols-2']">
    <div class="flex flex-col gap-4">
      <AppCard title="Cliente" subtitle="La cédula no se repite: un cliente es uno solo en todo el negocio." :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'">
        <div class="grid gap-4 sm:grid-cols-2">
          <AppField label="Cédula" name="client-document" required :hint="documentChecking ? 'Revisando si ya está registrada…' : undefined" :error="error('document_number')">
            <AppInputDocument id="client-document" :model-value="values.document_number" @update:model-value="emit('update', 'document_number', $event)" />
          </AppField>
          <AppField label="Nombre completo" name="client-name" required :error="error('name')">
            <AppInput id="client-name" :model-value="values.name" icon="icon-[solar--user-linear]" placeholder="María Fernanda Ospino" autocomplete="off" :autofocus="plain" @update:model-value="emit('update', 'name', $event)" />
          </AppField>
          <AppAlert v-if="documentTaken" tone="warning" :title="`Esa cédula ya es de ${documentTaken.name}`" class="sm:col-span-2">
            Un cliente se registra una sola vez.
            <template v-if="$slots['taken-action']" #action><slot name="taken-action" /></template>
          </AppAlert>
          <AppField label="Celular" name="client-phone" hint="Para escribirle por WhatsApp o llamarlo." :error="error('phone')">
            <AppInputTel id="client-phone" :model-value="values.phone" @update:model-value="emit('update', 'phone', $event)" />
          </AppField>
          <AppField label="Negocio u oficio" name="client-occupation" :error="error('occupation')">
            <AppInput id="client-occupation" :model-value="values.occupation" icon="icon-[solar--shop-linear]" placeholder="Venta de empanadas" @update:model-value="emit('update', 'occupation', $event)" />
          </AppField>
        </div>
      </AppCard>

      <AppCard title="Referencia" subtitle="Opcional. Alguien que lo conozca, por si no aparece." :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'">
        <div class="grid gap-4 sm:grid-cols-2">
          <AppField label="Nombre" name="client-ref-name" :error="error('reference_name')">
            <AppInput id="client-ref-name" :model-value="values.reference_name" icon="icon-[solar--users-group-rounded-linear]" placeholder="Yuranis Pérez" @update:model-value="emit('update', 'reference_name', $event)" />
          </AppField>
          <AppField label="Celular" name="client-ref-phone" :error="error('reference_phone')">
            <AppInputTel id="client-ref-phone" :model-value="values.reference_phone" @update:model-value="emit('update', 'reference_phone', $event)" />
          </AppField>
        </div>
      </AppCard>

      <AppCard title="Fotos" subtitle="Opcionales. Con el celular se toman con la cámara." :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'">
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
              @update:model-value="emit('set-photo', slot.field, $event)"
            />
            <AppButton v-if="slot.canRemove" type="button" label="Quitar" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="emit('remove-photo', slot.field)" />
          </div>
        </div>
      </AppCard>
    </div>

    <div class="flex flex-col gap-4">
      <AppCard title="Dónde vive" subtitle="La dirección y el pin en la casa: así el cobrador llega y se ordena la ruta." :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'">
        <div class="flex flex-col gap-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="Dirección" name="client-address" :error="error('address')">
              <AppInput id="client-address" :model-value="values.address" icon="icon-[solar--map-point-linear]" placeholder="Cra 5 # 13-13" @update:model-value="emit('update', 'address', $event)" />
            </AppField>
            <AppField label="Barrio" name="client-neighborhood" :error="error('neighborhood')">
              <AppInput id="client-neighborhood" :model-value="values.neighborhood" icon="icon-[solar--city-linear]" placeholder="Centro" @update:model-value="emit('update', 'neighborhood', $event)" />
            </AppField>
          </div>
          <AppField label="Pin de la casa" name="client-location" hint="Arrastra el pin hasta la puerta si quedó corrido." :error="error('location')">
            <AppLocationPicker :model-value="values.location" @update:model-value="emit('update', 'location', $event)" />
          </AppField>
          <AppButton v-if="values.location" type="button" label="Quitar el pin" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="emit('clear-location')" />
        </div>
      </AppCard>

      <AppCard v-if="canBlock" title="Bloqueo" :tone="plain ? 'muted' : 'card'" :padding="plain ? 'sm' : 'md'">
        <AppSwitch :model-value="values.is_blocked" name="client-blocked" label="Bloqueado: no se le puede prestar en ninguna ruta" @update:model-value="emit('update', 'is_blocked', $event)" />
      </AppCard>
    </div>
  </div>
</template>
