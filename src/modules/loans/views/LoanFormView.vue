<script setup>
import { AppButton, AppButtonCancel } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { ClientCreateModal, ClientDocumentLookup, ClientIdentity } from '@/modules/clients/components'
import { LoanChargeList, LoanDeliveryFields, LoanOptionsFields, LoanPlanSummary, LoanTermsFields } from '@/modules/loans/components'
import { useLoanForm } from '@/modules/loans/composables'
import { documentName } from '@/lib/country'

const {
  loading, notFound, title, eyebrow, lookupDocument, lookupSearching, lookupError, lookupMissing, searchDocument,
  canRegisterClient, registering, openRegister, registerDocument, selectClient,
  client, clientDetail, clientTo, canChangeClient, changeClient, clientBlocker, openElsewhere, clientError, previousNote,
  amount, amountHint, interestRate, installmentsCount, installmentOptions, frequency, everyDays, offDays, skipHolidays, rounding,
  interestOptions, canChangeInterest, frequencyOptions, roundingOptions, optionsLabel, optionsOpen,
  chargeItems, chargeTypeOptions, canEditCharges, canAddCharge, chargesError, addCharge, removeCharge, updateCharge,
  deliveryRows, methodOptions, canSplit, addPart, removePart, updatePart, deliveryError,
  summary, blocker, notice, error, canSave, submitLabel, saving, save, cancel,
} = useLoanForm()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" :title="title" description="Escribe cuánta plata le entregas. Si ya debe, el saldo se suma solo." />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este crédito" description="Vuelve al listado de créditos." />

  <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
    <div class="flex flex-col gap-4">
      <AppCard title="Cliente" :subtitle="client ? undefined : `Busca por ${documentName()}. Si no existe, lo registras aquí mismo.`">
        <div v-if="client" class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <ClientIdentity :name="client.name" :photo="client.photo_url" :detail="clientDetail" :to="clientTo" class="flex-1" />
            <AppButton v-if="canChangeClient" label="Cambiar" variant="ghost" size="sm" @click="changeClient" />
          </div>
          <AppAlert v-if="clientBlocker" tone="danger" title="No se le puede prestar">{{ clientBlocker }}</AppAlert>
          <AppAlert v-else-if="previousNote" tone="info" :title="previousNote.title">{{ previousNote.text }}</AppAlert>
          <AppAlert v-if="openElsewhere.length" tone="warning" title="Ya debe en otra ruta">{{ openElsewhere.join(' · ') }}</AppAlert>
        </div>
        <div v-else class="flex flex-col gap-3">
          <ClientDocumentLookup v-model="lookupDocument" :searching="lookupSearching" :error="lookupError || clientError" hint="Revisamos si ya debe en otra ruta." @search="searchDocument" />
          <AppAlert v-if="lookupMissing" tone="info" :title="`Aún no hay un cliente con ${documentName('ese')}`">
            {{ canRegisterClient ? 'Regístralo aquí mismo y sigues con el crédito.' : 'Pide que lo registren: no tienes permiso para crear clientes.' }}
            <template v-if="canRegisterClient" #action>
              <AppButton label="Registrar cliente" size="sm" icon="icon-[solar--user-plus-linear]" @click="openRegister" />
            </template>
          </AppAlert>
          <ClientCreateModal v-if="canRegisterClient" v-model:visible="registering" :document-number="registerDocument" submit-label="Registrar y seguir" @select="selectClient" />
        </div>
      </AppCard>

      <AppCard v-if="!clientBlocker" title="El préstamo">
        <div class="flex flex-col gap-5">
          <LoanTermsFields
            v-model:amount="amount"
            v-model:interest-rate="interestRate"
            v-model:frequency="frequency"
            v-model:installments-count="installmentsCount"
            v-model:every-days="everyDays"
            :interest-options="interestOptions"
            :can-change-interest="canChangeInterest"
            :frequency-options="frequencyOptions"
            :installment-options="installmentOptions"
            :amount-hint="amountHint"
            :error="error"
          />
          <AppField label="¿De dónde sale la plata?" name="loan-delivery" :hint="deliveryRows.length > 1 ? 'La primera parte se ajusta sola con lo que falte.' : undefined" :error="deliveryError">
            <LoanDeliveryFields :rows="deliveryRows" :method-options="methodOptions" :can-split="canSplit" @add="addPart" @remove="removePart" @update="updatePart" />
          </AppField>
          <LoanOptionsFields
            v-model:off-days="offDays"
            v-model:skip-holidays="skipHolidays"
            v-model:rounding="rounding"
            :rounding-options="roundingOptions"
            :summary="optionsLabel"
            :open="optionsOpen"
            :error="error"
          >
            <AppField label="Cargos" name="loan-charges" :hint="canEditCharges ? 'Se descuentan de lo que le entregas.' : 'Los pone la configuración del negocio.'" :error="chargesError">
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
          </LoanOptionsFields>
        </div>
      </AppCard>
    </div>

    <aside v-if="!clientBlocker" class="flex flex-col gap-4 xl:sticky xl:top-4 xl:self-start">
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
