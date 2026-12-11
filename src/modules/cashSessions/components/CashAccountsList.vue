<script setup>
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'

// Las cuentas de una caja (efectivo y cuentas personales): lo que debería haber en cada una y de dónde sale
// (base + recargas + recibió − prestó − gastó). `accounts`: filas de useCashAccounts · `total`: lo que suma todo.
defineProps({
  accounts: { type: Array, default: () => [] },
  total: { type: String, default: '' },
  totalLabel: { type: String, default: 'Responde por' },
})
</script>

<template>
  <div class="flex flex-col">
    <div v-for="account in accounts" :key="account.id" class="flex flex-col gap-1.5 border-b border-dashed border-border py-3">
      <div class="flex items-center justify-between gap-3">
        <PaymentMethodIdentity :name="account.name" :logo-url="account.logo" :system="account.isCash" :detail="account.hint" class="min-w-0 flex-1" />
        <div class="flex shrink-0 flex-col items-end">
          <span class="text-caption text-muted-foreground">Debería tener</span>
          <b :class="['font-display text-heading-md tabular-nums', account.negative && 'text-danger']">{{ account.expectedLabel }}</b>
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5 text-caption">
        <span v-for="part in account.parts" :key="part.label" :class="['rounded-full px-2 py-0.5 tabular-nums', part.tone]">{{ part.label }} {{ part.value }}</span>
      </div>
    </div>
    <div v-if="total" class="flex items-center justify-between gap-3 pt-3">
      <span class="font-semibold">{{ totalLabel }}</span>
      <b class="font-display text-heading-md tabular-nums">{{ total }}</b>
    </div>
  </div>
</template>
