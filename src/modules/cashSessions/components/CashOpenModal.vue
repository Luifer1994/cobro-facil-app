<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'

// Abrir caja: la base con la que sale, repartida en sus cuentas (efectivo y sus cuentas personales). La usan el tablero
// y la caja recién liquidada ("abrir la siguiente", con lo que le quedó en cada cuenta ya puesto).
defineProps({
  target: { type: Object, default: null },
  total: { type: String, default: '' },
  saving: Boolean,
  error: { type: Function, default: () => '' },
})
const visible = defineModel('visible', { type: Boolean, default: false })
const accounts = defineModel('accounts', { type: Array, default: () => [] })
const note = defineModel('note', { type: String, default: '' })
defineEmits(['save'])
</script>

<template>
  <AppModal v-model:visible="visible" title="Abrir caja" :description="target ? `${target.name}: su caja sirve en todas sus rutas. Cuenta desde su última liquidación de hoy.` : ''">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="$emit('save')">
      <AppField label="Base con la que sale" name="cash-base" required :hint="accounts.length > 1 ? 'Lo que se le entrega en efectivo y lo que tiene en cada una de sus cuentas para prestar y pagar.' : 'El efectivo que se le entrega para prestar y dar cambio.'" :error="error('base_amount') || error('accounts')">
        <div class="flex flex-col gap-2">
          <div v-for="account in accounts" :key="account.id ?? 'cash'" class="flex items-center gap-3">
            <PaymentMethodIdentity :name="account.name" :logo-url="account.logo" :system="account.isCash" class="min-w-0 flex-1" />
            <AppInputMoney :id="`cash-base-${account.id ?? 'cash'}`" v-model="account.amount" class="w-40 shrink-0" />
          </div>
          <p v-if="accounts.length > 1" class="flex justify-between border-t border-border pt-2 text-body-sm"><span class="text-muted-foreground">Base total</span><b class="tabular-nums">{{ total }}</b></p>
        </div>
      </AppField>
      <AppField label="Nota" name="cash-open-note">
        <AppTextarea id="cash-open-note" v-model="note" :rows="2" :maxlength="255" placeholder="Opcional · p. ej. turno de la tarde" />
      </AppField>
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="visible = false" />
        <AppButtonSave type="submit" label="Abrir caja" :loading="saving" />
      </div>
    </form>
  </AppModal>
</template>
