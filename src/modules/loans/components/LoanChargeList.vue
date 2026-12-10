<script setup>
import { AppButton, AppButtonIconDelete } from '@/components/ui/buttons'
import { AppInput, AppInputMoney, AppInputNumber, AppSelectButton } from '@/components/ui/inputs'

// Cargos que se descuentan al entregar (seguro, papelería…). En la configuración se arman todos; en el crédito
// solo los cambia quien tiene permiso, el resto los ve. `items`: [{ name, type, value, amountLabel? }].
defineProps({
  items: { type: Array, default: () => [] },
  typeOptions: { type: Array, default: () => [] },
  editable: Boolean,
  renamable: Boolean,
  canAdd: Boolean,
  idPrefix: { type: String, default: 'charge' },
  emptyText: { type: String, default: 'Sin cargos.' },
})
const emit = defineEmits(['add', 'remove', 'update'])
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="!items.length" class="text-body-sm text-muted-foreground">{{ emptyText }}</p>

    <ul v-else class="flex flex-col divide-y divide-border">
      <li v-for="(item, index) in items" :key="index" class="flex flex-wrap items-center gap-2 py-2">
        <AppInput
          v-if="editable && renamable"
          :id="`${idPrefix}-name-${index}`"
          :model-value="item.name"
          :maxlength="40"
          placeholder="Seguro, papelería…"
          class="min-w-36 flex-1"
          :aria-label="`Nombre del cargo ${index + 1}`"
          @update:model-value="emit('update', index, { name: $event })"
        />
        <b v-else class="min-w-0 flex-1 truncate text-body-sm">{{ item.name }}</b>

        <template v-if="editable">
          <AppSelectButton :model-value="item.type" :options="typeOptions" size="sm" class="w-24" :aria-label="`Tipo del cargo ${index + 1}`" @update:model-value="emit('update', index, { type: $event })" />
          <AppInputNumber
            v-if="item.type === 'percent'"
            :id="`${idPrefix}-value-${index}`"
            :model-value="item.value"
            suffix=" %"
            :decimals="1"
            :min="0"
            :max="50"
            class="w-28"
            :aria-label="`Porcentaje del cargo ${index + 1}`"
            @update:model-value="emit('update', index, { value: $event })"
          />
          <AppInputMoney
            v-else
            :id="`${idPrefix}-value-${index}`"
            :model-value="item.value"
            class="w-36"
            :aria-label="`Valor del cargo ${index + 1}`"
            @update:model-value="emit('update', index, { value: $event })"
          />
        </template>
        <span v-else class="text-caption text-muted-foreground">{{ item.type === 'percent' ? `${item.value} %` : 'Valor fijo' }}</span>

        <span v-if="item.amountLabel" class="min-w-20 text-right text-body-sm font-semibold tabular-nums">{{ item.amountLabel }}</span>
        <AppButtonIconDelete v-if="editable" size="sm" :label="`Quitar ${item.name || 'cargo'}`" @click="emit('remove', index)" />
      </li>
    </ul>

    <AppButton v-if="editable && canAdd" type="button" label="Agregar cargo" variant="soft" size="sm" icon="icon-[solar--add-circle-linear]" class="self-start" @click="emit('add')" />
  </div>
</template>
