<script setup>
import { AppWeekdays } from '@/components/ui/cobro'
import { AppField } from '@/components/ui/forms'
import { AppChip, AppInputMoney, AppInputNumber, AppSelectButton, AppSwitch } from '@/components/ui/inputs'

// Condiciones de un crédito de cuota fija: monto, interés, frecuencia, cuotas, días sin cobro, festivos y redondeo.
// Lo usan nuevo crédito y renovar. `error(campo)` trae el mensaje de cada campo.
defineProps({
  interestOptions: { type: Array, default: () => [] },
  canChangeInterest: Boolean,
  frequencyOptions: { type: Array, default: () => [] },
  roundingOptions: { type: Array, default: () => [] },
  amountLabel: { type: String, default: '¿Cuánto le prestas?' },
  amountHint: { type: String, default: '' },
  error: { type: Function, required: true },
})
const amount = defineModel('amount', { type: Number, default: null })
const interestRate = defineModel('interestRate', { type: Number, default: null })
const frequency = defineModel('frequency', { type: String, default: 'diario' })
const installmentsCount = defineModel('installmentsCount', { type: Number, default: null })
const everyDays = defineModel('everyDays', { type: Number, default: null })
const offDays = defineModel('offDays', { type: Array, default: () => [] })
const skipHolidays = defineModel('skipHolidays', { type: Boolean, default: true })
const rounding = defineModel('rounding', { type: Number, default: 100 })
</script>

<template>
  <div class="flex flex-col gap-4">
    <AppField :label="amountLabel" name="loan-amount" required :hint="amountHint" :error="error('amount')">
      <AppInputMoney id="loan-amount" v-model="amount" placeholder="$ 500.000" />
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

    <div class="grid gap-4 sm:grid-cols-2">
      <AppField label="Número de cuotas" name="loan-installments" required :error="error('installments_count')">
        <AppInputNumber id="loan-installments" v-model="installmentsCount" icon="icon-[solar--hashtag-linear]" :min="1" :max="366" />
      </AppField>
      <AppField v-if="frequency === 'cada'" label="Cada cuántos días" name="loan-every-days" required :error="error('every_days')">
        <AppInputNumber id="loan-every-days" v-model="everyDays" suffix=" días" :min="1" :max="60" />
      </AppField>
    </div>

    <AppField label="Días que NO se cobra" name="loan-off-days" hint="Toca un día para quitarlo o volverlo a poner." :error="error('off_days')">
      <AppWeekdays v-model="offDays" />
    </AppField>

    <AppSwitch v-model="skipHolidays" name="loan-holidays" label="Saltar festivos de Colombia: la cuota pasa al siguiente día hábil" />

    <AppField label="Redondear la cuota a" name="loan-rounding" :error="error('rounding')">
      <AppSelectButton v-model="rounding" :options="roundingOptions" size="sm" />
    </AppField>
  </div>
</template>
