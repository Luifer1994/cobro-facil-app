<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'

// Recargar una caja abierta. La usan el tablero (la de cualquiera), la caja de una persona y "Mi caja" (quien liquida).
defineProps({
  target: { type: String, default: '' },
  total: { type: String, default: '' },
  canSave: Boolean,
  saving: Boolean,
  error: { type: Function, default: () => '' },
})
const visible = defineModel('visible', { type: Boolean, default: false })
const accounts = defineModel('accounts', { type: Array, default: () => [] })
const note = defineModel('note', { type: String, default: '' })
defineEmits(['save'])
</script>

<template>
  <AppModal v-model:visible="visible" :title="target ? `Recargar a ${target}` : 'Recargar mi caja'" description="Lo que entra en efectivo y lo que se consigna a sus cuentas. Se suma a la base de la caja abierta.">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="$emit('save')">
      <AppField label="¿Cuánto y a dónde llega?" name="cash-top-up" required :error="error('amount') || error('accounts')">
        <div class="flex flex-col gap-2">
          <div v-for="account in accounts" :key="account.id ?? 'cash'" class="flex items-center gap-3">
            <PaymentMethodIdentity :name="account.name" :logo-url="account.logo" :system="account.isCash" :detail="account.isCash ? 'En mano' : 'Consignación'" class="min-w-0 flex-1" />
            <AppInputMoney :id="`cash-top-up-${account.id ?? 'cash'}`" v-model="account.amount" class="w-40 shrink-0" />
          </div>
          <p v-if="accounts.length > 1" class="flex justify-between border-t border-border pt-2 text-body-sm"><span class="text-muted-foreground">Recarga total</span><b class="tabular-nums">{{ total }}</b></p>
        </div>
      </AppField>
      <AppField label="Para qué" name="cash-top-up-note"><AppTextarea id="cash-top-up-note" v-model="note" :rows="2" :maxlength="255" placeholder="Opcional · p. ej. para un crédito grande" /></AppField>
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="visible = false" />
        <AppButtonSave type="submit" label="Recargar" :loading="saving" :disabled="!canSave" />
      </div>
    </form>
  </AppModal>
</template>
