<script setup>
import { AppButton, AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppSwitch } from '@/components/ui/inputs'
import { PaymentMethodLogo, PaymentMethodQr } from '@/modules/paymentMethods/components'
import { usePaymentMethodList } from '@/modules/paymentMethods/composables'

const { loading, cards, saving, canUpdate, headerAction, setActive, setRequireProof } = usePaymentMethodList()
</script>

<template>
  <AppPageHeader eyebrow="El cliente puede pagar por aquí" title="Medios de pago" description="Las cuentas y los QR que el cobrador le muestra al cliente." :action="headerAction" />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <div v-else class="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
    <AppCard v-for="card in cards" :key="card.id">
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-3">
          <PaymentMethodLogo :logo="card.logo" />
          <span class="min-w-0 flex-1">
            <b class="block truncate text-body-sm">{{ card.title }}</b>
            <span class="block truncate text-caption text-muted-foreground">{{ card.subtitle }}</span>
          </span>
          <AppButtonIconEdit v-if="canUpdate" :to="card.editTo" size="sm" />
          <AppSwitch v-if="!card.isCash" :id="`pm-active-${card.id}`" :model-value="card.isActive" :disabled="!canUpdate || saving" label="Activo" hide-label @update:model-value="setActive(card, $event)" />
        </div>

        <template v-if="!card.isCash">
          <div v-if="card.hasQr" class="flex items-center gap-4">
            <PaymentMethodQr :src="card.qrUrl" :alt="`QR de ${card.title}`" />
            <div class="flex min-w-0 flex-col items-start gap-1.5">
              <AppBadge label="QR cargado" tone="success" dot />
              <span class="text-caption text-muted-foreground">{{ card.qrNote }}</span>
              <AppButton v-if="canUpdate" label="Cambiar QR" variant="ghost" size="sm" icon="icon-[solar--upload-linear]" :to="card.editTo" class="-ml-3" />
            </div>
          </div>
          <AppButton v-else-if="canUpdate" label="Subir QR" variant="muted" icon="icon-[solar--qr-code-linear]" :to="card.editTo" block />

          <div class="flex items-center justify-between gap-3">
            <label :for="`pm-proof-${card.id}`" class="min-w-0">
              <b class="block text-body-sm">Pedir captura</b>
              <span class="block text-caption text-muted-foreground">Obligatoria al registrar el pago</span>
            </label>
            <AppSwitch :id="`pm-proof-${card.id}`" :model-value="card.requireProof" :disabled="!canUpdate || saving" label="Pedir captura" hide-label @update:model-value="setRequireProof(card, $event)" />
          </div>

          <p v-if="!card.isActive" class="text-caption text-muted-foreground">Apagado: el cobrador no ve esta opción en el celular.</p>
        </template>
      </div>
    </AppCard>
  </div>
</template>
