<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppAlert } from '@/components/ui/feedback'
import { useCashGate } from '@/modules/cashSessions/composables'

// Aviso arriba de Inicio y Cobrar hoy cuando el cobrador no tiene caja abierta en la ruta.
const { closed, title, text, openTo } = useCashGate()
</script>

<template>
  <AppAlert v-if="closed" tone="warning" :title="title" icon="icon-[solar--safe-square-linear]">
    {{ text }}
    <template v-if="openTo" #action><AppButton label="Abrir mi caja" size="sm" icon="icon-[solar--safe-square-linear]" :to="openTo" /></template>
  </AppAlert>
</template>
