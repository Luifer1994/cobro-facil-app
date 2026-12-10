<script setup>
// Rol en un listado: escudo en disco, nombre y una línea de detalle opcional.
defineProps({
  name: { type: String, required: true },
  detail: { type: String, default: '' },
  size: { type: String, default: 'sm' },
})
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <span :class="['grid shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground', size === 'md' ? 'size-10' : 'size-8']">
      <span :class="['icon-[solar--shield-check-linear]', size === 'md' ? 'size-5' : 'size-4']" aria-hidden="true" />
    </span>
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </span>
</template>
