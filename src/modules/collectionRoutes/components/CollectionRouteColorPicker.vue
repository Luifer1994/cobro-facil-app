<script setup>
// Color de la ruta: identifica sus clientes en el mapa y en los listados.
defineProps({ options: { type: Array, required: true } }) // [{ value, label, dot }]
const model = defineModel({ type: String, default: null })
</script>

<template>
  <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="Color de la ruta">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      :aria-label="option.label"
      :title="option.label"
      :class="['grid size-10 place-items-center rounded-full ring-offset-2 ring-offset-card transition', option.dot, model === option.value ? 'ring-2 ring-foreground' : 'hover:scale-105']"
      @click="model = option.value"
    >
      <span v-if="model === option.value" class="icon-[solar--check-read-linear] size-5 text-primary-foreground" aria-hidden="true" />
    </button>
  </div>
</template>
