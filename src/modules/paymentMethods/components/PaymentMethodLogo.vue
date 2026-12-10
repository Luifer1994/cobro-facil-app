<script setup>
// Disco con el color de marca del medio (N de Nequi, B de Bancolombia…) o un ícono si no tiene letra.
defineProps({
  logo: { type: Object, required: true }, // { short?, icon?, logo } de PAYMENT_METHOD_TYPES
  size: { type: String, default: 'md' },
})
const sizes = { sm: 'size-8 rounded-[10px] text-xs', md: 'size-10 rounded-xl text-sm' }
</script>

<template>
  <span :class="['grid shrink-0 place-items-center font-extrabold', sizes[size], logo.logo]" aria-hidden="true">
    <span v-if="logo.icon" :class="[logo.icon, 'size-5']" />
    <template v-else>{{ logo.short }}</template>
  </span>
</template>
