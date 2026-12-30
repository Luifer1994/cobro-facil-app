<script setup>
import { AppButton, AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckboxGroup, AppInput, AppPhotoUpload, AppSelect, AppSelectButton, AppSwitch } from '@/components/ui/inputs'
import { usePaymentMethodForm } from '@/modules/paymentMethods/composables'
import { country } from '@/lib/country'

const {
  loading, notFound, locked, title, submitLabel, name, accountNumber, accountHolder,
  logo, currentLogoUrl, canRemoveLogo, removeLogo, qr, currentQrUrl, canRemoveQr, removeQr,
  requireProof, isActive, kind, ownerId, restrictUsers, userIds, kindOptions, people, error, saving, save, cancel,
} = usePaymentMethodForm()
</script>

<template>
  <AppPageHeader eyebrow="Medios de pago" :title="title" description="El nombre, la cuenta y el QR que el cobrador le muestra al cliente para que pague." />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <AppEmpty v-else-if="notFound" title="No encontramos este medio de pago" description="Puede que lo hayan quitado. Vuelve al listado." />

  <AppEmpty v-else-if="locked" title="Este medio lo crea el sistema" description="Siempre está disponible para cobrar y no se puede cambiar." />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Medio de pago" :subtitle="`Como lo reconoce el cliente: ${country().wallet}, el banco, la cuenta del negocio…`">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre" name="pm-name" required :error="error('name')">
            <AppInput id="pm-name" v-model="name" icon="icon-[solar--wallet-linear]" :placeholder="country().wallet" />
          </AppField>
          <AppField label="Número de cuenta o celular" name="pm-account" :error="error('account_number')">
            <AppInput id="pm-account" v-model="accountNumber" icon="icon-[solar--card-linear]" inputmode="numeric" placeholder="300 412 7788" />
          </AppField>
          <AppField label="A nombre de" name="pm-holder" :error="error('account_holder')">
            <AppInput id="pm-holder" v-model="accountHolder" icon="icon-[solar--user-linear]" placeholder="Andrés Rojas" />
          </AppField>
          <AppField label="Logo" name="pm-logo" hint="Opcional. Si no subes uno, se usa la inicial del nombre.">
            <div class="flex max-w-48 flex-col gap-2">
              <AppPhotoUpload v-model="logo" title="Subir logo" hint="JPG, PNG o WEBP, hasta 2 MB" icon="icon-[solar--gallery-plus-linear]" :preview-url="currentLogoUrl" :invalid="!!error('logo')" :error-text="error('logo')" accept="image/png,image/jpeg,image/webp" />
              <AppButton v-if="canRemoveLogo" type="button" label="Quitar logo" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="removeLogo" />
            </div>
          </AppField>
        </div>
      </AppCard>

      <div class="flex flex-col gap-4">
        <AppCard title="QR" subtitle="Opcional. La imagen la descargas desde la app de tu banco.">
          <div class="flex max-w-72 flex-col gap-3">
            <AppPhotoUpload v-model="qr" title="Subir imagen del QR" hint="JPG, PNG o WEBP, hasta 4 MB" icon="icon-[solar--qr-code-linear]" :preview-url="currentQrUrl" :invalid="!!error('qr')" :error-text="error('qr')" accept="image/png,image/jpeg,image/webp" />
            <AppButton v-if="canRemoveQr" type="button" label="Quitar QR" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="removeQr" />
          </div>
        </AppCard>

        <AppCard title="¿De quién es?" :subtitle="`Del negocio: el cliente le paga directo al negocio. De una persona: su ${country().wallet} o su banco, donde le consignan y desde donde presta o paga (su saldo es parte de su caja).`">
          <div class="flex flex-col gap-4">
            <AppSelectButton v-model="kind" :options="kindOptions" size="sm" />
            <AppField v-if="kind === 'personal'" label="¿De quién es la cuenta?" name="pm-owner" required :error="error('owner_id')">
              <AppSelect v-model="ownerId" :options="people" placeholder="Elige la persona" filter />
            </AppField>
            <template v-else>
              <AppSwitch v-model="restrictUsers" name="pm-restrict" label="Solo para algunas personas (si no, lo ven todos al cobrar)" />
              <AppField v-if="restrictUsers" label="¿Quiénes lo ven al cobrar?" name="pm-users" :error="error('user_ids')">
                <AppCheckboxGroup v-model="userIds" :options="people" name="pm-users" :columns="2" />
              </AppField>
            </template>
          </div>
        </AppCard>

        <AppCard title="Al cobrar">
          <div class="flex flex-col gap-4">
            <AppSwitch v-model="requireProof" name="pm-proof" label="Pedir captura del pago" />
            <AppSwitch v-model="isActive" name="pm-active" label="Activo: el cobrador lo ve en el celular" />
          </div>
        </AppCard>
      </div>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
