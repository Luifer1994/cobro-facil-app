<script setup>
import PaymentMethodLogo from '@/modules/paymentMethods/components/PaymentMethodLogo.vue'

// Medio de pago en un listado: logo, nombre y la cuenta (o "Lo crea el sistema").
defineProps({
  name: { type: String, required: true },
  logoUrl: { type: String, default: null },
  system: Boolean,
  detail: { type: String, default: '' },
})
</script>

<template>
  <span class="flex min-w-0 items-center gap-3">
    <PaymentMethodLogo :name="name" :src="logoUrl" :system="system" />
    <span class="min-w-0">
      <b class="block truncate text-body-sm font-semibold">{{ name }}</b>
      <span v-if="detail" class="block truncate text-caption text-muted-foreground">{{ detail }}</span>
    </span>
  </span>
</template>
