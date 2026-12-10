<script setup>
import { AppAvatar } from '@/components/ui/display'

// Usuario en un listado: avatar con iniciales, nombre y una línea de detalle (correo o rol).
defineProps({
  name: { type: String, required: true },
  detail: { type: String, default: '' },
  size: { type: String, default: 'sm' },
})
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <AppAvatar :name="name" :size="size" />
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </span>
</template>
