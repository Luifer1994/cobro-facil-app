<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'

// Abrir caja: la base con la que sale el cobrador. La usan el tablero y la caja recién liquidada ("abrir la siguiente").
defineProps({
  target: { type: Object, default: null },
  saving: Boolean,
  error: { type: Function, default: () => '' },
})
const visible = defineModel('visible', { type: Boolean, default: false })
const base = defineModel('base', { type: Number, default: 0 })
const note = defineModel('note', { type: String, default: '' })
defineEmits(['save'])
</script>

<template>
  <AppModal v-model:visible="visible" title="Abrir caja" :description="target ? `${target.name}: su caja sirve en todas sus rutas. Cuenta desde su última liquidación de hoy.` : ''">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="$emit('save')">
      <AppField label="Base con la que sale" name="cash-base" required hint="El efectivo que se le entrega para prestar y dar cambio." :error="error('base_amount')">
        <AppInputMoney id="cash-base" v-model="base" />
      </AppField>
      <AppField label="Nota" name="cash-open-note">
        <AppTextarea id="cash-open-note" v-model="note" :rows="2" :maxlength="255" placeholder="Opcional · p. ej. turno de la tarde" />
      </AppField>
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="visible = false" />
        <AppButtonSave type="submit" label="Abrir caja" :loading="saving" />
      </div>
    </form>
  </AppModal>
</template>
