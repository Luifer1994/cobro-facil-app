<script setup>
import { AppButton, AppButtonCancel } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { ClientCreateModal, ClientDocumentLookup, ClientIdentity } from '@/modules/clients/components'
import { LoanChargeList, LoanDeliveryFields, LoanPlanSummary, LoanTermsFields } from '@/modules/loans/components'
import { useLoanForm } from '@/modules/loans/composables'

const {
  loading, eyebrow, lookupDocument, lookupSearching, lookupError, lookupMissing, searchDocument,
  canRegisterClient, registering, openRegister, registerDocument, selectClient,
  client, clientDetail, clientTo, changeClient, clientBlocker, openHereTo, openElsewhere, clientError,
  amount, interestRate, installmentsCount, frequency, everyDays, offDays, skipHolidays, rounding,
  interestOptions, canChangeInterest, frequencyOptions, roundingOptions, amountHint,
  chargeItems, chargeTypeOptions, canEditCharges, canAddCharge, chargesError, addCharge, removeCharge, updateCharge,
  deliveryRows, methodOptions, canSplit, addPart, removePart, updatePart, deliveryError,
  summary, blocker, notice, error, canSave, submitLabel, saving, save, cancel,
} = useLoanForm()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Nuevo crédito" description="El plan de cuotas se calcula mientras escribes: días sin cobro, festivos y redondeo." />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
    <div class="flex flex-col gap-4">
      <AppCard title="1 · Cliente" subtitle="Busca por cédula. Si no existe, lo registras primero.">
        <div v-if="client" class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <ClientIdentity :name="client.name" :photo="client.photo_url" :detail="clientDetail" :to="clientTo" class="flex-1" />
            <AppButton label="Cambiar" variant="ghost" size="sm" @click="changeClient" />
          </div>
          <AppAlert v-if="clientBlocker" tone="danger" title="No se le puede prestar">
            {{ clientBlocker }}
            <template v-if="openHereTo" #action>
              <AppButton label="Renovar ese crédito" size="sm" :to="openHereTo" icon="icon-[solar--refresh-linear]" />
            </template>
          </AppAlert>
          <AppAlert v-else-if="openElsewhere.length" tone="warning" title="Ya debe en otra ruta">
            {{ openElsewhere.join(' · ') }}
          </AppAlert>
          <AppAlert v-else tone="success">Sin créditos abiertos en otras rutas.</AppAlert>
        </div>
        <div v-else class="flex flex-col gap-3">
          <ClientDocumentLookup v-model="lookupDocument" :searching="lookupSearching" :error="lookupError || clientError" hint="Revisamos si ya debe en otra ruta." @search="searchDocument" />
          <AppAlert v-if="lookupMissing" tone="info" title="Esa cédula no está registrada">
            {{ canRegisterClient ? 'Regístralo aquí mismo y sigues con el crédito.' : 'Pide que lo registren: no tienes permiso para crear clientes.' }}
            <template v-if="canRegisterClient" #action>
              <AppButton label="Registrar cliente" size="sm" icon="icon-[solar--user-plus-linear]" @click="openRegister" />
            </template>
          </AppAlert>
          <ClientCreateModal v-if="canRegisterClient" v-model:visible="registering" :document-number="registerDocument" submit-label="Registrar y seguir" @select="selectClient" />
        </div>
      </AppCard>

      <AppCard title="2 · Condiciones" subtitle="Cuota fija: interés sobre el monto, repartido en cuotas iguales.">
        <LoanTermsFields
          v-model:amount="amount"
          v-model:interest-rate="interestRate"
          v-model:frequency="frequency"
          v-model:installments-count="installmentsCount"
          v-model:every-days="everyDays"
          v-model:off-days="offDays"
          v-model:skip-holidays="skipHolidays"
          v-model:rounding="rounding"
          :interest-options="interestOptions"
          :can-change-interest="canChangeInterest"
          :frequency-options="frequencyOptions"
          :rounding-options="roundingOptions"
          :amount-hint="amountHint"
          :error="error"
        />
      </AppCard>

      <AppCard title="3 · Entrega del dinero" subtitle="Los cargos se descuentan de lo que le das; el dinero puede salir por varios medios.">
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
        <AppAlert v-if="blocker" tone="danger" title="No se puede prestar">{{ blocker }}</AppAlert>
        <AppAlert v-else-if="notice" tone="warning" title="Necesita aprobación">{{ notice }}</AppAlert>
        <div class="flex gap-2">
          <AppButtonCancel type="button" class="flex-1" @click="cancel" />
          <AppButton :label="submitLabel" icon="icon-[solar--check-circle-linear]" class="flex-[2]" :loading="saving" :disabled="!canSave" @click="save" />
        </div>
      </LoanPlanSummary>
    </aside>
  </div>
</template>
