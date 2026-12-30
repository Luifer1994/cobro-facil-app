<script setup>
import { AppField } from '@/components/ui/forms'
import { AppChip, AppInputMoney, AppInputNumber, AppSelectButton } from '@/components/ui/inputs'
import { country } from '@/lib/country'
import { money } from '@/lib/format'

// Lo que se decide en cada crédito: cuánta plata se entrega, interés, cada cuánto paga y en cuántas cuotas.
// Lo que casi nunca cambia (días sin cobro, festivos, redondeo, cargos) va en LoanOptionsFields.
// `error(campo)` trae el mensaje de cada campo.
defineProps({
  interestOptions: { type: Array, default: () => [] },
  canChangeInterest: Boolean,
  frequencyOptions: { type: Array, default: () => [] },
  installmentOptions: { type: Array, default: () => [] },
  amountHint: { type: String, default: '' },
  error: { type: Function, required: true },
})
const amount = defineModel('amount', { type: Number, default: null })
const interestRate = defineModel('interestRate', { type: Number, default: null })
const frequency = defineModel('frequency', { type: String, default: 'diario' })
const installmentsCount = defineModel('installmentsCount', { type: Number, default: null })
const everyDays = defineModel('everyDays', { type: Number, default: null })
</script>

<template>
  <div class="flex flex-col gap-4">
    <AppField label="¿Cuánta plata le entregas?" name="loan-amount" required :hint="amountHint" :error="error('amount')">
      <AppInputMoney id="loan-amount" v-model="amount" :placeholder="money(country().money.sample * 5)" />
    </AppField>

    <AppField label="Interés" name="loan-interest" :hint="canChangeInterest ? 'Toca uno o escribe otro.' : 'Los que permite el negocio.'" :error="error('interest_rate')">
      <div class="flex flex-wrap items-center gap-2">
        <AppChip v-for="option in interestOptions" :key="option.value" :label="option.label" :selected="interestRate === option.value" @click="interestRate = option.value" />
        <AppInputNumber v-if="canChangeInterest" id="loan-interest" v-model="interestRate" suffix=" %" :decimals="2" :min="0" :max="100" class="w-28" aria-label="Otro interés" />
      </div>
    </AppField>

    <AppField label="¿Cada cuánto paga?" name="loan-frequency" :error="error('frequency')">
      <AppSelectButton v-model="frequency" :options="frequencyOptions" size="sm" />
    </AppField>

    <AppField v-if="frequency === 'cada'" label="Cada cuántos días" name="loan-every-days" required :error="error('every_days')">
      <AppInputNumber id="loan-every-days" v-model="everyDays" suffix=" días" :min="1" :max="60" />
    </AppField>

    <AppField label="¿En cuántas cuotas?" name="loan-installments" required :error="error('installments_count')">
      <div class="flex flex-wrap items-center gap-2">
        <AppChip v-for="count in installmentOptions" :key="count" :label="String(count)" :selected="installmentsCount === count" @click="installmentsCount = count" />
        <AppInputNumber id="loan-installments" v-model="installmentsCount" icon="icon-[solar--hashtag-linear]" :min="1" :max="366" class="w-28" aria-label="Otro número de cuotas" />
      </div>
    </AppField>
  </div>
</template>
