<script setup>
import { AppEmpty } from '@/components/ui/feedback'
</script>

<!-- Entra sola al módulo que corresponda apenas le den permisos (useSessionSync). -->
<template>
  <AppEmpty
    icon="icon-[solar--lock-keyhole-minimalistic-linear]"
    title="Tu usuario aún no tiene permisos"
    description="Pídele al administrador del negocio que te asigne un rol. Apenas lo haga, aquí te aparecen tus módulos."
  />
</template>
