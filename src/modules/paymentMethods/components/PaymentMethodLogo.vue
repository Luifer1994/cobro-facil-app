<script setup>
// Logo que subió el negocio o, si no tiene, un disco con la inicial del nombre. El efectivo lleva su ícono.
defineProps({
  name: { type: String, required: true },
  src: { type: String, default: null },
  system: Boolean,
  size: { type: String, default: 'md' },
})
const sizes = { sm: 'size-8 rounded-[10px] text-xs', md: 'size-10 rounded-xl text-sm', lg: 'size-16 rounded-2xl text-xl' }
</script>

<template>
  <span :class="['grid shrink-0 place-items-center overflow-hidden font-extrabold', sizes[size], src ? 'bg-qr-surface' : 'bg-primary-soft text-primary']" aria-hidden="true">
    <img v-if="src" :src="src" alt="" class="size-full object-contain" />
    <span v-else-if="system" class="icon-[solar--wad-of-money-linear] size-5" />
    <template v-else>{{ name.trim().charAt(0).toUpperCase() }}</template>
  </span>
</template>
