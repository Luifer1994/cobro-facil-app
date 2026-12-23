<script setup>
import { AppButton, AppButtonIconDelete } from '@/components/ui/buttons'
import { AppInputMoney, AppSelect } from '@/components/ui/inputs'

// Cómo sale el dinero: uno o varios medios (efectivo + Nequi…). Con uno solo no se escribe el
// valor (sale todo de ahí); con varios, la primera parte se ajusta sola con lo que falte.
// `rows`: [{ payment_method_id, amount, auto }].
defineProps({
  rows: { type: Array, default: () => [] },
  methodOptions: { type: Array, default: () => [] },
  canSplit: Boolean,
})
const emit = defineEmits(['add', 'remove', 'update'])
</script>

<template>
  <div class="flex flex-col gap-2">
    <div v-for="(row, index) in rows" :key="index" class="flex items-center gap-2">
      <AppSelect
        :model-value="row.payment_method_id"
        :options="methodOptions"
        placeholder="Medio"
        class="min-w-0 flex-1"
        :aria-label="`Medio de la parte ${index + 1}`"
        @update:model-value="emit('update', index, { payment_method_id: $event })"
      />
      <AppInputMoney
        v-if="rows.length > 1"
        :id="`loan-delivery-${index}`"
        :model-value="row.amount"
        :disabled="row.auto"
        class="w-40"
        :aria-label="`Valor de la parte ${index + 1}`"
        @update:model-value="emit('update', index, { amount: $event ?? 0 })"
      />
      <AppButtonIconDelete v-if="index > 0" size="sm" label="Quitar esta parte" @click="emit('remove', index)" />
    </div>
    <AppButton v-if="canSplit" type="button" label="Dividir con otro medio" variant="soft" size="sm" icon="icon-[solar--add-circle-linear]" class="self-start" @click="emit('add')" />
  </div>
</template>
