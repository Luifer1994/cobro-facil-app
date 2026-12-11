<script setup>
import { AppAlert } from '@/components/ui/feedback'
import { useCashGate } from '@/modules/cashSessions/composables'

// Aviso arriba de Inicio y Cobrar hoy cuando el cobrador no tiene caja abierta en la ruta.
const { closed, title, text } = useCashGate()
</script>

<template>
  <AppAlert v-if="closed" tone="warning" :title="title" icon="icon-[solar--safe-square-linear]">{{ text }}</AppAlert>
</template>
