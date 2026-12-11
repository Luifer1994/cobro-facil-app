<script setup>
import { AppButton, AppButtonCancel, AppButtonNoPay, AppButtonSave } from '@/components/ui/buttons'
import { AppKeypad, AppLoanStatus, AppPayMethod, AppPaymentSplit } from '@/components/ui/cobro'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppChip, AppInput, AppInputMoney, AppPhotoUpload, AppRadioGroup, AppSelect, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { ClientIdentity } from '@/modules/clients/components'
import { PaymentMethodInfo } from '@/modules/payments/components'
import { useNoPayForm, usePaymentForm } from '@/modules/payments/composables'

const {
  loading, failed, failedMessage, loan, clientDetail, figures, todayLabel, todayNote, amount, quick, installments, today, overpaymentMode,
  methodId, methods, parts, splitting, canAddPart, addPart, removePart, partOptions, mainLabel, methodInfos, evidence, note, locationNote, houseAction, savingHouse, saveHouse, farFromHouse, blocker, error, canSave, submitLabel, saving, save, cancel,
} = usePaymentForm()
const {
  noPayOpen, openNoPay, closeNoPay, reasonOptions, reason, noPayNote, quickNotes, toggleQuickNote, addingNote, newNote, newNoteError, startNewNote,
  cancelNewNote, saveNewNote, creatingNote, nextVisitLabel, noPayError, canSaveNoPay, savingNoPay, saveNoPay,
} = useNoPayForm()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="failed || !loan" title="No se puede cobrar" :description="failedMessage" />

  <template v-else>
    <AppPageHeader :eyebrow="clientDetail" :title="loan.client?.name ?? loan.code" />

    <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div class="flex flex-col gap-4">
        <AppCard>
          <div class="flex items-center gap-3">
            <ClientIdentity :name="loan.client?.name ?? ''" :photo="loan.client?.photo_url" :detail="loan.client?.address || 'Sin dirección'" class="min-w-0 flex-1" />
            <AppLoanStatus :status="loan.state" />
          </div>
          <dl class="mt-3 grid grid-cols-3 gap-2">
            <div v-for="figure in figures" :key="figure.label" class="rounded-xl bg-muted px-3 py-2">
              <dt class="text-caption text-muted-foreground">{{ figure.label }}</dt>
              <dd class="font-display font-bold tabular-nums">{{ figure.value }}</dd>
            </div>
          </dl>
          <div class="mt-3 flex items-baseline justify-between gap-3">
            <span class="text-body-sm text-muted-foreground">Hoy le toca</span>
            <b class="font-display text-heading-md tabular-nums">{{ todayLabel }}</b>
          </div>
          <p class="text-caption text-muted-foreground">{{ todayNote }}</p>
        </AppCard>

        <AppCard title="¿Cómo pagó?" :subtitle="splitting ? 'El principal se lleva lo que falta del total.' : undefined">
          <div class="flex flex-col gap-3">
            <AppField name="payment-method" :error="error('payment_method_id')">
              <AppPayMethod v-model="methodId" :methods="methods" />
            </AppField>
            <p v-if="mainLabel" class="text-body-sm font-semibold">{{ mainLabel }}</p>
            <!-- Otra parte en otro medio (p. ej. efectivo + Nequi). -->
            <div v-for="part in parts" :key="part.key" class="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-border p-2.5">
              <AppField label="Otro medio" :name="`payment-part-${part.key}`" class="min-w-36 flex-1">
                <AppSelect v-model="part.methodId" :options="partOptions(part)" />
              </AppField>
              <AppField label="Valor" :name="`payment-part-amount-${part.key}`" class="min-w-36 flex-1">
                <AppInputMoney :id="`payment-part-amount-${part.key}`" v-model="part.amount" />
              </AppField>
              <AppButton label="Quitar" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" @click="removePart(part.key)" />
            </div>
            <AppButton v-if="canAddPart" :label="splitting ? 'Agregar otro medio' : 'Pagó con dos medios'" variant="ghost" size="sm" icon="icon-[solar--add-circle-linear]" class="self-start" @click="addPart" />
            <PaymentMethodInfo v-for="info in methodInfos" :key="info.id" :method="info" />
          </div>
        </AppCard>

        <AppCard title="Evidencia" subtitle="Opcional: foto del billete, recibo o captura de la transferencia.">
          <div class="flex flex-col gap-3">
            <AppPhotoUpload v-model="evidence" title="Tomar foto" hint="Hasta 6 MB" accept="image/png,image/jpeg,image/webp" capture="environment" :invalid="!!error('evidence')" :error-text="error('evidence')" class="max-w-48" />
            <AppAlert :tone="farFromHouse ? 'warning' : 'info'">
              {{ locationNote }}
              <span v-if="houseAction" class="mt-1 block text-caption opacity-80">{{ houseAction.hint }}</span>
              <template v-if="houseAction" #action>
                <AppButton
                  :label="houseAction.label"
                  :icon="houseAction.kind === 'save' ? 'icon-[solar--map-point-add-linear]' : 'icon-[solar--gps-linear]'"
                  :variant="houseAction.kind === 'save' ? 'primary' : 'ghost'"
                  size="sm"
                  :loading="savingHouse"
                  @click="saveHouse"
                />
              </template>
            </AppAlert>
            <AppField label="Nota" name="payment-note" :error="error('note')">
              <AppTextarea id="payment-note" v-model="note" :maxlength="255" :rows="2" placeholder="Opcional" />
            </AppField>
          </div>
        </AppCard>
      </div>

      <div class="flex flex-col gap-4">
        <AppCard title="Valor que recibes">
          <AppKeypad v-model="amount" :quick="quick" />
          <AppAlert v-if="blocker" tone="danger" class="mt-3">{{ blocker }}</AppAlert>
          <p v-else-if="error('amount')" class="mt-2 text-caption text-danger">{{ error('amount') }}</p>
        </AppCard>

        <AppCard title="Así se reparte">
          <AppPaymentSplit :cuotas="installments" :amount="amount" :today="today" :mode="overpaymentMode" />
        </AppCard>

        <div class="flex flex-col gap-2 sm:flex-row-reverse">
          <AppButtonSave :label="submitLabel" :loading="saving" :disabled="!canSave" block @click="save" />
          <AppButtonNoPay block @click="openNoPay" />
        </div>
        <AppButtonCancel type="button" variant="ghost" @click="cancel" />
      </div>
    </div>

    <AppModal v-model:visible="noPayOpen" title="No pagó" :description="nextVisitLabel">
      <form class="flex flex-col gap-4" novalidate @submit.prevent="saveNoPay">
        <AppField label="¿Qué pasó?" name="no-pay-reason" required :error="noPayError">
          <AppRadioGroup v-model="reason" :options="reasonOptions" name="no-pay-reason" />
        </AppField>
        <AppField label="Nota" name="no-pay-note" :required="reason === 'other'" hint="Toca una nota rápida o escribe la tuya.">
          <div class="flex flex-col gap-2.5">
            <div class="flex flex-wrap gap-2">
              <AppChip
                v-for="quick in quickNotes"
                :key="quick.id"
                :label="quick.text"
                :selected="quick.selected"
                :icon="quick.pending ? 'icon-[solar--cloud-upload-linear]' : undefined"
                @click="toggleQuickNote(quick)"
              />
              <AppChip v-if="!addingNote" label="Nueva nota" icon="icon-[solar--add-circle-linear]" @click="startNewNote" />
            </div>
            <div v-if="addingNote" class="flex flex-wrap items-start gap-2">
              <AppInput id="no-pay-new-note" v-model="newNote" class="min-w-0 basis-full sm:basis-0 sm:flex-1" :maxlength="80" placeholder="Ej.: Se fue de viaje" :invalid="!!newNoteError" @keydown.enter.prevent="saveNewNote" />
              <AppButton type="button" label="Agregar" size="sm" :loading="creatingNote" :disabled="newNote.trim().length < 2" @click="saveNewNote" />
              <AppButton type="button" label="Cancelar" size="sm" variant="ghost" @click="cancelNewNote" />
            </div>
            <p v-if="newNoteError" class="text-caption text-danger">{{ newNoteError }}</p>
            <AppTextarea id="no-pay-note" v-model="noPayNote" :maxlength="255" :rows="2" placeholder="Opcional" />
          </div>
        </AppField>
        <div class="flex justify-end gap-2">
          <AppButton type="button" label="Cancelar" variant="ghost" @click="closeNoPay" />
          <AppButtonSave type="submit" label="Guardar visita" :loading="savingNoPay" :disabled="!canSaveNoPay" />
        </div>
      </form>
    </AppModal>
  </template>
</template>
