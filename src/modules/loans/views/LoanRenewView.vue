<script setup>
import { AppButton, AppButtonCancel } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { LoanChargeList, LoanDeliveryFields, LoanPlanSummary, LoanTermsFields } from '@/modules/loans/components'
import { useRenewLoanForm } from '@/modules/loans/composables'

const {
  loading, notFound, eyebrow, notRenewable, balanceLabel,
  amount, interestRate, installmentsCount, frequency, everyDays, offDays, skipHolidays, rounding,
  interestOptions, canChangeInterest, frequencyOptions, roundingOptions,
  chargeItems, chargeTypeOptions, canEditCharges, canAddCharge, chargesError, addCharge, removeCharge, updateCharge,
  deliveryRows, methodOptions, canSplit, addPart, removePart, updatePart, deliveryError,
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

      <AppCard title="Entrega del dinero" subtitle="Los cargos se descuentan de lo que le das; el dinero puede salir por varios medios.">
        <div class="flex flex-col gap-5">
          <AppField label="Cargos" name="loan-charges" :hint="canEditCharges ? undefined : 'Los pone la configuración del negocio.'" :error="chargesError">
            <LoanChargeList
              :items="chargeItems"
              :type-options="chargeTypeOptions"
              :editable="canEditCharges"
              renamable
              :can-add="canAddCharge"
              id-prefix="loan-charge"
              empty-text="Este crédito no tiene cargos."
              @add="addCharge"
              @remove="removeCharge"
              @update="updateCharge"
            />
          </AppField>
          <AppField label="Cómo sale el dinero" name="loan-delivery" hint="La primera parte se ajusta sola con lo que falte." :error="deliveryError">
            <LoanDeliveryFields :rows="deliveryRows" :method-options="methodOptions" :can-split="canSplit" @add="addPart" @remove="removePart" @update="updatePart" />
          </AppField>
        </div>
      </AppCard>
    </div>

    <aside class="flex flex-col gap-4 xl:sticky xl:top-4 xl:self-start">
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
