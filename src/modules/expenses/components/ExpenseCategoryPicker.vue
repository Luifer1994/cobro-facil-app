<script setup>
// Rejilla de categorías del formulario de gasto (docs/design-system: gasto-nuevo): ícono en disco y nombre.
// options: [{ id, name, icon, tone, selected }] · v-model: id elegido.
defineProps({ options: { type: Array, required: true } })
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <div class="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Categoría del gasto">
    <button
      v-for="option in options"
      :key="option.id"
      type="button"
      role="radio"
      :aria-checked="option.selected"
      :class="['flex min-w-0 flex-col items-center gap-2 rounded-2xl px-2 py-3.5 text-center transition', option.selected ? 'bg-primary-soft ring-2 ring-primary' : 'bg-muted active:bg-accent-soft']"
      @click="model = option.id"
    >
      <span :class="['grid size-10 place-items-center rounded-full', option.tone]"><span :class="[option.icon, 'size-5.5']" aria-hidden="true" /></span>
      <b class="w-full truncate text-body-sm">{{ option.name }}</b>
    </button>
  </div>
</template>
