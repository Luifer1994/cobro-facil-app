<script setup>
import { AppSwitch } from '@/components/ui/inputs'

// Fila de ajuste: título y explicación a la izquierda, interruptor a la derecha.
defineProps({
  name: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: undefined },
})
const model = defineModel({ type: Boolean, default: false })
</script>

<template>
  <div class="flex items-center justify-between gap-4 py-3">
    <label :for="name" class="min-w-0">
      <b class="block text-body-sm">{{ title }}</b>
      <span v-if="description" class="block text-caption text-muted-foreground">{{ description }}</span>
    </label>
    <AppSwitch :id="name" v-model="model" :name="name" :label="title" hide-label />
  </div>
</template>
