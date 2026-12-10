<script setup>
// Ruta en un listado: punto con su color (el mismo del mapa), nombre y una línea de detalle.
defineProps({
  name: { type: String, required: true },
  dot: { type: String, required: true }, // clase bg-route-*
  detail: { type: String, default: '' },
})
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <span :class="['grid size-9 shrink-0 place-items-center rounded-full', dot]" aria-hidden="true">
      <span class="icon-[solar--route-linear] size-[18px] text-primary-foreground" />
    </span>
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </span>
</template>
