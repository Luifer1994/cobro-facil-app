<script setup>
import { AppAvatar } from '@/components/ui/display'

// Cliente en un listado: su foto (o iniciales), nombre y una línea de detalle. Con `to` abre la ficha.
defineProps({
  name: { type: String, required: true },
  photo: { type: String, default: null },
  detail: { type: String, default: '' },
  to: { type: Object, default: null },
})
</script>

<template>
  <component :is="to ? 'RouterLink' : 'span'" :to="to" class="flex min-w-0 items-center gap-3 rounded-lg">
    <AppAvatar :name="name" :src="photo" size="md" />
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold" :class="to && 'hover:underline'">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </component>
</template>
