<script setup>
import { AppButton, AppButtonWhatsApp } from '@/components/ui/buttons'
import { AppReceipt } from '@/components/ui/cobro'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { usePaymentReceipt } from '@/modules/payments/composables'

const {
  loading, notFound, payment, receipt, voided, voidedNote, syncNote, title, subtitle, whatsapp, nextTo, nextLabel, loanTo,
  canVoid, voidOpen, voidReason, voidError, openVoid, closeVoid, submitVoid, voiding,
} = usePaymentReceipt()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <AppEmpty v-else-if="notFound" title="No encontramos este pago" description="Puede que sea de una ruta en la que no trabajas." />

  <template v-else>
    <AppPageHeader :eyebrow="payment.client?.name" :title="title" :description="subtitle" />

    <div class="grid gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div class="flex flex-col items-center gap-3">
        <AppAlert v-if="voided" tone="danger" title="Anulado" class="w-full">{{ voidedNote }}</AppAlert>
        <AppAlert v-if="syncNote" :tone="syncNote.tone" :title="syncNote.title" class="w-full">{{ syncNote.text }}</AppAlert>
        <AppReceipt :receipt="receipt" :class="voided && 'opacity-60'" />
      </div>

      <AppCard title="¿Qué sigue?">
        <div class="flex flex-col gap-2">
          <AppButton v-if="nextTo" :label="nextLabel" :to="nextTo" icon="icon-[solar--arrow-right-linear]" icon-pos="right" block />
          <AppButtonWhatsApp v-if="whatsapp" :phone="whatsapp.phone" :message="whatsapp.message" label="Enviar recibo por WhatsApp" variant="soft" block />
          <AppButton v-if="loanTo" label="Ver el crédito" variant="ghost" :to="loanTo" block />
          <AppButton v-if="canVoid" label="Anular pago" variant="danger-ghost" icon="icon-[solar--close-circle-linear]" block @click="openVoid" />
        </div>
      </AppCard>
    </div>

    <AppModal v-model:visible="voidOpen" title="Anular pago" description="Lo que abonó vuelve al saldo del crédito. Queda guardado con el motivo." tone="danger">
      <form class="flex flex-col gap-4" novalidate @submit.prevent="submitVoid">
        <AppField label="Motivo" name="payment-void-reason" required :error="voidError">
          <AppTextarea id="payment-void-reason" v-model="voidReason" :maxlength="255" placeholder="Se registró dos veces, valor equivocado…" />
        </AppField>
        <div class="flex justify-end gap-2">
          <AppButton type="button" label="Cancelar" variant="ghost" @click="closeVoid" />
          <AppButton type="submit" label="Anular" variant="danger" :loading="voiding" />
        </div>
      </form>
    </AppModal>
  </template>
</template>
