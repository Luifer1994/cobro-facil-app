<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppCard } from '@/components/ui/display'
import PaymentMethodIdentity from '@/modules/paymentMethods/components/PaymentMethodIdentity.vue'

// Mis cuentas: las cuentas personales de quien usa el celular (su Nequi, su banco). `editable`: hay señal para guardar.
defineProps({ accounts: { type: Array, default: () => [] }, editable: Boolean })
defineEmits(['add', 'edit'])
</script>

<template>
  <AppCard title="Mis cuentas" subtitle="Tu Nequi o tu banco: donde te consignan y desde donde prestas o pagas.">
    <template #actions><AppButton v-if="editable" label="Agregar" icon="icon-[solar--add-circle-linear]" variant="ghost" size="sm" @click="$emit('add')" /></template>
    <p v-if="!accounts.length" class="text-body-sm text-muted-foreground">Aún no tienes cuentas: si te consignan a tu Nequi, agrégalo para registrar lo que prestas o pagas desde ahí.</p>
    <ul v-else class="flex flex-col divide-y divide-border">
      <li v-for="account in accounts" :key="account.id" class="flex items-center justify-between gap-3 py-2.5">
        <PaymentMethodIdentity :name="account.name" :logo-url="account.logo_url" :detail="account.detail" />
        <AppButton v-if="editable" label="Editar" variant="ghost" size="sm" @click="$emit('edit', account)" />
      </li>
    </ul>
    <p v-if="!editable" class="mt-2 text-caption text-muted-foreground">Para agregar o cambiar una cuenta necesitas señal.</p>
  </AppCard>
</template>
