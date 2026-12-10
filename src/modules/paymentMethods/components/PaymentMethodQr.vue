<script setup>
// La imagen del QR siempre sobre blanco, también en modo oscuro: así la lee la cámara del cliente.
defineProps({
  src: { type: String, default: null },
  alt: { type: String, default: 'Código QR' },
})
</script>

<template>
  <div class="grid aspect-square w-28 shrink-0 place-items-center overflow-hidden rounded-2xl bg-qr-surface p-2">
    <img v-if="src" :src="src" :alt="alt" class="size-full object-contain" />
    <span v-else class="icon-[solar--qr-code-linear] size-8 animate-pulse text-muted-foreground" aria-hidden="true" />
  </div>
</template>
