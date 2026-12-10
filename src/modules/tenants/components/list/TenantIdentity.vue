<script setup>
import { initials } from '@/lib/format'

// Negocio en un listado: iniciales en oro sobre la bóveda (como en el menú lateral), nombre y detalle.
defineProps({
  name: { type: String, required: true },
  detail: { type: String, default: '' },
  size: { type: String, default: 'sm' },
})
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <span :class="['grid shrink-0 place-items-center bg-hero font-display font-extrabold text-accent', size === 'md' ? 'size-10 rounded-xl text-sm' : 'size-8 rounded-[10px] text-xs']" aria-hidden="true">
      {{ initials(name) }}
    </span>
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </span>
</template>
