<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppChip, AppInputNumber } from '@/components/ui/inputs'

// Opciones de interés que verá el cobrador al prestar. Tocar una la deja como sugerida; la x la quita.
defineProps({
  options: { type: Array, default: () => [] },
  canAdd: Boolean,
})
const emit = defineEmits(['add', 'remove'])
const selected = defineModel('selected', { type: Number, default: null })
const draft = defineModel('draft', { type: Number, default: null })
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <span v-for="option in options" :key="option" class="inline-flex items-center gap-1">
        <AppChip :label="`${option} %`" :selected="option === selected" :icon="option === selected ? 'icon-[solar--star-bold]' : undefined" @click="selected = option" />
        <button v-if="options.length > 1" type="button" class="grid size-6 place-items-center rounded-full text-muted-foreground transition hover:bg-danger-soft hover:text-danger" :aria-label="`Quitar ${option} %`" @click="emit('remove', option)">
          <span class="icon-[solar--close-circle-linear] size-4" aria-hidden="true" />
        </button>
      </span>
    </div>
    <div v-if="canAdd" class="flex items-center gap-2">
      <AppInputNumber id="settings-new-interest" v-model="draft" suffix=" %" :min="1" :max="100" :decimals="1" placeholder="Otro %" class="max-w-40" @keydown.enter.prevent="$event.target.blur(); emit('add')" />
      <AppButton type="button" label="Agregar" variant="soft" icon="icon-[solar--add-circle-linear]" @click="emit('add')" />
    </div>
  </div>
</template>
