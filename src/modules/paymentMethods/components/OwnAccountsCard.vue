<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppCard } from '@/components/ui/display'
import PaymentMethodIdentity from '@/modules/paymentMethods/components/PaymentMethodIdentity.vue'
import { country } from '@/lib/country'

// Mis cuentas (resumen en Mi caja): las cuentas personales de quien usa el celular. `manageTo`: la pantalla Mis cuentas.
defineProps({ accounts: { type: Array, default: () => [] }, manageTo: { type: Object, required: true } })
</script>

<template>
  <AppCard title="Mis cuentas" :subtitle="`Tu ${country().wallet} o tu banco: donde te consignan y desde donde prestas o pagas.`">
    <template #actions><AppButton :label="accounts.length ? 'Administrar' : 'Agregar'" :icon="accounts.length ? 'icon-[solar--settings-linear]' : 'icon-[solar--add-circle-linear]'" variant="ghost" size="sm" :to="manageTo" /></template>
    <p v-if="!accounts.length" class="text-body-sm text-muted-foreground">Aún no tienes cuentas: si te consignan a tu {{ country().wallet }}, agrégalo para registrar lo que prestas o pagas desde ahí.</p>
    <ul v-else class="flex flex-col divide-y divide-border">
      <li v-for="account in accounts" :key="account.id" class="py-2.5">
        <PaymentMethodIdentity :name="account.name" :logo-url="account.logo_url" :detail="account.detail" />
      </li>
    </ul>
  </AppCard>
</template>
