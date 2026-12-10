<script setup>
import PaymentMethodLogo from '@/modules/paymentMethods/components/PaymentMethodLogo.vue'

// Elegir qué medio se agrega: tarjetas con el logo, como en el cobro.
defineProps({ options: { type: Array, required: true } }) // [{ value, label, short?, icon?, logo }]
const model = defineModel({ type: String, default: null })
</script>

<template>
  <div class="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Medio de pago">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="model === option.value"
      :class="['flex items-center gap-2.5 rounded-2xl p-2.5 text-left text-body-sm font-bold ring-inset transition', model === option.value ? 'bg-primary-soft ring-2 ring-primary' : 'bg-card ring-[1.5px] ring-border']"
      @click="model = option.value"
    >
      <PaymentMethodLogo :logo="option" size="sm" />
      {{ option.label }}
    </button>
  </div>
</template>
