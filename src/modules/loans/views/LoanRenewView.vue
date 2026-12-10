<script setup>
import { AppButton, AppButtonCancel } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppOptionCard } from '@/components/ui/inputs'
import { LoanPlanSummary, LoanTermsFields } from '@/modules/loans/components'
import { useRenewLoanForm } from '@/modules/loans/composables'

const {
  loading, notFound, eyebrow, notRenewable, balanceLabel, previousLabel, newAmountLabel, deliveredLabel,
  amount, interestRate, installmentsCount, frequency, everyDays, offDays, skipHolidays, rounding, paymentMethodId,
  interestOptions, canChangeInterest, frequencyOptions, roundingOptions, paymentMethods,
  summary, blocker, notice, error, canSave, submitLabel, saving, save, cancel,
} = useRenewLoanForm()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Renovar crédito" description="El saldo que debe se descuenta del nuevo préstamo y el anterior queda cerrado como renovado." />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este crédito" description="Vuelve al listado de créditos." />

  <AppAlert v-else-if="notRenewable" tone="warning" title="No se puede renovar">{{ notRenewable }}</AppAlert>

  <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
    <div class="flex flex-col gap-4">
      <AppCard title="Nuevas condiciones">
        <LoanTermsFields
          v-model:amount="amount"
          v-model:interest-rate="interestRate"
          v-model:frequency="frequency"
          v-model:installments-count="installmentsCount"
          v-model:every-days="everyDays"
          v-model:off-days="offDays"
          v-model:skip-holidays="skipHolidays"
          v-model:rounding="rounding"
          amount-label="Nuevo monto"
          :amount-hint="`Tiene que ser mayor que el saldo: ${balanceLabel}`"
          :interest-options="interestOptions"
          :can-change-interest="canChangeInterest"
          :frequency-options="frequencyOptions"
          :rounding-options="roundingOptions"
          :error="error"
        />
      </AppCard>

      <AppCard title="Entrega del dinero">
        <AppField name="loan-payment-method" :error="error('payment_method_id')">
          <div class="grid gap-2 sm:grid-cols-2">
            <AppOptionCard v-for="method in paymentMethods" :key="method.id" v-model="paymentMethodId" :value="method.id" :title="method.name" :description="method.is_system ? 'De la base del cobrador' : 'Transferencia'" />
          </div>
        </AppField>
      </AppCard>
    </div>

    <aside class="flex flex-col gap-4 xl:sticky xl:top-4 xl:self-start">
      <AppCard title="Cuenta de la renovación">
        <dl class="flex flex-col divide-y divide-border text-body-sm tabular-nums">
          <div class="flex justify-between gap-3 py-2"><dt>+ Nuevo préstamo</dt><dd class="font-semibold">{{ newAmountLabel }}</dd></div>
          <div class="flex justify-between gap-3 py-2"><dt>− {{ previousLabel }}</dt><dd class="font-semibold">{{ balanceLabel }}</dd></div>
          <div class="flex justify-between gap-3 py-2 text-body font-bold"><dt>= Le entregas en mano</dt><dd>{{ deliveredLabel }}</dd></div>
        </dl>
      </AppCard>
      <LoanPlanSummary :summary="summary">
        <AppAlert v-if="blocker" tone="danger" title="No se puede renovar">{{ blocker }}</AppAlert>
        <AppAlert v-else-if="notice" tone="warning" title="Necesita aprobación">{{ notice }}</AppAlert>
        <div class="flex gap-2">
          <AppButtonCancel type="button" class="flex-1" @click="cancel" />
          <AppButton :label="submitLabel" icon="icon-[solar--refresh-linear]" class="flex-[2]" :loading="saving" :disabled="!canSave" @click="save" />
        </div>
      </LoanPlanSummary>
    </aside>
  </div>
</template>
