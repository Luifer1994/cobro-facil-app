<script setup>
import { AppButton, AppButtonIconCopy, AppButtonShowQr } from '@/components/ui/buttons'
import { PaymentMethodQr } from '@/modules/paymentMethods/components'
import { AppModal } from '@/components/ui/overlays'

// Datos para pagar con un medio que no es efectivo: cuenta (para copiar), titular y el QR (se amplía para que el
// cliente lo escanee). `method`: { name, short, logo, account, holder, qr, proof, amount } (amount: lo que va por este medio).
defineProps({ method: { type: Object, required: true } })
// El QR ampliado se abre aquí mismo (no hace falta que la pantalla lo maneje).
const qrOpen = defineModel('qrOpen', { type: Boolean, default: false })
</script>

<template>
  <div class="flex flex-col gap-3 rounded-xl bg-muted p-3">
    <div class="flex items-center gap-3">
      <img v-if="method.logo" :src="method.logo" :alt="method.name" class="size-10 shrink-0 rounded-[11px] object-cover" />
      <span v-else class="grid size-10 shrink-0 place-items-center rounded-[11px] bg-card text-xs font-extrabold">{{ method.short }}</span>
      <div class="min-w-0 flex-1">
        <b class="block truncate text-body-sm">{{ method.name }}<span v-if="method.amount" class="font-semibold text-muted-foreground"> · {{ method.amount }}</span></b>
        <span v-if="method.account" class="flex items-center gap-1 text-body-sm tabular-nums">{{ method.account }}<AppButtonIconCopy :text="method.account" success-message="Número copiado" /></span>
        <span v-if="method.holder" class="block truncate text-caption text-muted-foreground">{{ method.holder }}</span>
        <span v-if="!method.account && !method.qr" class="text-caption text-muted-foreground">Sin cuenta ni QR configurados.</span>
        <span v-if="method.proof" class="block text-caption font-semibold text-warning">Pide la captura del pago.</span>
      </div>
      <button v-if="method.qr" type="button" class="shrink-0" :aria-label="`Ver el QR de ${method.name} en grande`" @click="qrOpen = true">
        <PaymentMethodQr :src="method.qr" :alt="`QR de ${method.name}`" class="!w-16 !rounded-xl !p-1" />
      </button>
    </div>
    <AppButtonShowQr v-if="method.qr" label="Mostrar QR al cliente" block @click="qrOpen = true" />
  </div>

  <!-- QR grande sobre blanco (también en modo oscuro) para que la cámara del cliente lo lea de una. -->
  <AppModal v-model:visible="qrOpen" :title="`Paga con ${method.name}`" :description="method.amount ? `Valor: ${method.amount}` : 'Escanea el código con tu app'">
    <div class="flex flex-col items-center gap-3">
      <div class="w-full max-w-80 rounded-2xl bg-qr-surface p-4">
        <img :src="method.qr" :alt="`QR de ${method.name}`" class="aspect-square w-full object-contain" />
      </div>
      <b v-if="method.amount" class="font-display text-heading-lg tabular-nums">{{ method.amount }}</b>
      <p v-if="method.account" class="flex items-center gap-1 text-center text-body-sm">
        <b class="tabular-nums">{{ method.account }}</b><span v-if="method.holder" class="text-muted-foreground"> · {{ method.holder }}</span>
        <AppButtonIconCopy :text="method.account" success-message="Número copiado" />
      </p>
      <AppButton label="Listo" block @click="qrOpen = false" />
    </div>
  </AppModal>
</template>
