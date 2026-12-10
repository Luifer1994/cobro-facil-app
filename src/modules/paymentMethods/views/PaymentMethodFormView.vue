<script setup>
import { AppButton, AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppPhotoUpload, AppSwitch } from '@/components/ui/inputs'
import { PaymentMethodTypePicker } from '@/modules/paymentMethods/components'
import { usePaymentMethodForm } from '@/modules/paymentMethods/composables'

const {
  editing, isCash, loading, notFound, title, description, submitLabel, typeOptions, type, showName, showBreb, accountLabel,
  name, accountNumber, accountHolder, brebKey, qr, currentQrUrl, canRemoveQr, removeQr, requireProof, isActive,
  error, saving, save, cancel,
} = usePaymentMethodForm()
</script>

<template>
  <AppPageHeader eyebrow="Medios de pago" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <AppEmpty v-else-if="notFound" title="No encontramos este medio de pago" description="Puede que lo hayan quitado. Vuelve al listado." />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard v-if="!isCash" title="Cuenta" subtitle="Lo que ve el cliente para transferir.">
        <div class="flex flex-col gap-4">
          <AppField v-if="!editing" label="Medio" name="pm-type" required :error="error('type')">
            <PaymentMethodTypePicker v-model="type" :options="typeOptions" />
          </AppField>
          <AppField v-if="showName" label="Nombre del banco" name="pm-name" required :error="error('name')">
            <AppInput id="pm-name" v-model="name" icon="icon-[solar--buildings-2-linear]" placeholder="Banco de Bogotá" />
          </AppField>
          <AppField :label="accountLabel" name="pm-account" :error="error('account_number')">
            <AppInput id="pm-account" v-model="accountNumber" icon="icon-[solar--card-linear]" inputmode="numeric" placeholder="300 412 7788" />
          </AppField>
          <AppField label="A nombre de" name="pm-holder" :error="error('account_holder')">
            <AppInput id="pm-holder" v-model="accountHolder" icon="icon-[solar--user-linear]" placeholder="Andrés Rojas" />
          </AppField>
          <AppField v-if="showBreb" label="Llave Bre-B" name="pm-breb" hint="Opcional: pagos inmediatos entre bancos." :error="error('breb_key')">
            <AppInput id="pm-breb" v-model="brebKey" icon="icon-[solar--link-round-linear]" placeholder="@minegocio" />
          </AppField>
        </div>
      </AppCard>

      <div class="flex flex-col gap-4">
        <AppCard v-if="!isCash" title="QR" subtitle="La imagen la descargas desde la app de tu banco.">
          <div class="flex max-w-72 flex-col gap-3">
            <AppPhotoUpload v-model="qr" title="Subir imagen del QR" hint="JPG, PNG o WEBP, hasta 4 MB" icon="icon-[solar--qr-code-linear]" :preview-url="currentQrUrl" :invalid="!!error('qr')" :error-text="error('qr')" accept="image/png,image/jpeg,image/webp" />
            <AppButton v-if="canRemoveQr" type="button" label="Quitar QR" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" class="self-start" @click="removeQr" />
          </div>
        </AppCard>

        <AppCard title="Al cobrar">
          <div class="flex flex-col gap-4">
            <AppSwitch v-model="requireProof" name="pm-proof" :label="isCash ? 'Pedir foto del recibo' : 'Pedir captura del pago'" />
            <AppSwitch v-if="!isCash" v-model="isActive" name="pm-active" label="Activo: el cobrador lo ve en el celular" />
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
