<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppPhotoUpload, AppSwitch } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { PaymentMethodIdentity, PaymentMethodQr } from '@/modules/paymentMethods/components'
import { useMyAccounts } from '@/modules/paymentMethods/composables'
import { country } from '@/lib/country'

const {
  loading, accounts, canEdit,
  accountFormVisible, accountEditing, accountName, accountNumber, accountHolder, accountActive, accountLogo, accountQr,
  accountLogoUrl, accountQrUrl, canRemoveLogo, canRemoveQr, removeAccountLogo, removeAccountQr, accountError, startAccount, saveAccount, savingAccount,
} = useMyAccounts()
</script>

<template>
  <AppPageHeader eyebrow="Caja" title="Mis cuentas" :description="`Tu ${country().wallet} o tu banco: donde te consignan la base, donde el cliente te puede pagar y desde donde prestas o pagas gastos.`">
    <AppButton v-if="canEdit" label="Agregar cuenta" icon="icon-[solar--add-circle-linear]" @click="startAccount()" />
  </AppPageHeader>

  <AppAlert v-if="!canEdit" tone="warning" class="mb-4">Sin señal puedes ver tus cuentas; para agregar o cambiar una necesitas señal.</AppAlert>

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <AppEmpty v-else-if="!accounts.length" icon="icon-[solar--card-2-linear]" title="Aún no tienes cuentas" :description="`Si te consignan a tu ${country().wallet} o cobras a tu cuenta, agrégala: así tu caja sabe cuánto tienes en ella.`">
    <AppButton v-if="canEdit" label="Agregar cuenta" icon="icon-[solar--add-circle-linear]" @click="startAccount()" />
  </AppEmpty>

  <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    <AppCard v-for="account in accounts" :key="account.id">
      <div class="flex flex-col gap-3">
        <div class="flex items-start justify-between gap-2">
          <PaymentMethodIdentity :name="account.name" :logo-url="account.logo_url" :detail="account.detail" class="min-w-0 flex-1" />
          <AppBadge :label="account.status.label" :tone="account.status.tone" dot />
        </div>
        <PaymentMethodQr v-if="account.qr_url" :src="account.qr_url" :alt="`QR de ${account.name}`" />
        <p v-else class="text-caption text-muted-foreground">Sin QR: súbelo para que el cliente te pague escaneando.</p>
        <AppButton v-if="canEdit" label="Editar" icon="icon-[solar--pen-2-linear]" variant="outline" size="sm" class="self-start" @click="startAccount(account)" />
      </div>
    </AppCard>
  </div>

  <AppModal v-model:visible="accountFormVisible" :title="accountEditing ? 'Editar cuenta' : 'Agregar cuenta'" description="Solo tú la ves al cobrar, prestar y gastar. Su saldo hace parte de tu caja.">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="saveAccount">
      <AppField label="Nombre" name="own-account-name" required :error="accountError('name')"><AppInput id="own-account-name" v-model="accountName" :placeholder="`Ej.: ${country().wallet}`" :maxlength="60" /></AppField>
      <AppField label="Número o celular" name="own-account-number" :error="accountError('account_number')"><AppInput id="own-account-number" v-model="accountNumber" inputmode="numeric" :maxlength="40" /></AppField>
      <AppField label="A nombre de" name="own-account-holder" :error="accountError('account_holder')"><AppInput id="own-account-holder" v-model="accountHolder" :maxlength="120" /></AppField>
      <div class="grid gap-4 sm:grid-cols-2">
        <AppField label="QR (opcional)" name="own-account-qr" :error="accountError('qr')">
          <div class="flex flex-col gap-2">
            <AppPhotoUpload v-model="accountQr" title="Subir QR" hint="Lo descargas de tu app" icon="icon-[solar--qr-code-linear]" :preview-url="accountQrUrl" accept="image/png,image/jpeg,image/webp" />
            <AppButton v-if="canRemoveQr" type="button" label="Quitar QR" variant="ghost" size="sm" class="self-start" @click="removeAccountQr" />
          </div>
        </AppField>
        <AppField label="Logo (opcional)" name="own-account-logo" :error="accountError('logo')">
          <div class="flex flex-col gap-2">
            <AppPhotoUpload v-model="accountLogo" title="Subir logo" hint="Hasta 2 MB" icon="icon-[solar--gallery-plus-linear]" :preview-url="accountLogoUrl" accept="image/png,image/jpeg,image/webp" />
            <AppButton v-if="canRemoveLogo" type="button" label="Quitar logo" variant="ghost" size="sm" class="self-start" @click="removeAccountLogo" />
          </div>
        </AppField>
      </div>
      <AppSwitch v-if="accountEditing" v-model="accountActive" name="own-account-active" label="Activa: la veo al cobrar, prestar y gastar" />
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="accountFormVisible = false" />
        <AppButton type="submit" label="Guardar" :loading="savingAccount" :disabled="accountName.trim().length < 2" />
      </div>
    </form>
  </AppModal>
</template>
