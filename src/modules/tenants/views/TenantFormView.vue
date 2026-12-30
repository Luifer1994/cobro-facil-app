<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputDocument, AppInputEmail, AppInputPassword, AppInputTel, AppSelect, AppSwitch } from '@/components/ui/inputs'
import { useTenantForm } from '@/modules/tenants/composables'

const {
  loading, title, description, details, submitLabel, editing,
  name, country, countryOptions, countryHint, place, currency, currencies, timezone, timezones, documentType, documentNumber, documentTypes, phone, accessEmail,
  adminName, email, password, isActive, error, saving, save, cancel,
} = useTenantForm()
</script>

<template>
  <AppPageHeader eyebrow="Negocios" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Negocio" :subtitle="details">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre del negocio" name="tenant-name" required :error="error('name')">
            <AppInput id="tenant-name" v-model="name" icon="icon-[solar--shop-2-linear]" placeholder="Inversiones La Esperanza" />
          </AppField>
          <AppField label="País" name="tenant-country" required :hint="countryHint" :error="error('country')">
            <AppSelect id="tenant-country" v-model="country" :options="countryOptions" />
          </AppField>
          <AppField v-if="currencies.length > 1" label="Moneda" name="tenant-currency" required :error="error('currency')">
            <AppSelect id="tenant-currency" v-model="currency" :options="currencies" />
          </AppField>
          <AppField v-if="timezones.length > 1" label="Zona horaria" name="tenant-timezone" required hint="Con ella se cierran los días y las cajas." :error="error('timezone')">
            <AppSelect id="tenant-timezone" v-model="timezone" :options="timezones" />
          </AppField>
          <div class="grid gap-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
            <AppField label="Tipo de documento" name="tenant-document-type" required :error="error('document_type')">
              <AppSelect id="tenant-document-type" v-model="documentType" :options="documentTypes" />
            </AppField>
            <AppField label="Número de documento" name="tenant-document" required :error="error('document_number')">
              <AppInputDocument id="tenant-document" v-model="documentNumber" :document-type="documentType" :country="place" />
            </AppField>
          </div>
          <AppField label="Celular" name="tenant-phone" required hint="Para llamarlo o escribirle por WhatsApp." :error="error('phone')">
            <AppInputTel id="tenant-phone" v-model="phone" :country="place" />
          </AppField>
          <AppField v-if="editing" label="Correo" name="tenant-access-email" hint="Es el acceso de su administrador; no se cambia aquí.">
            <AppInputEmail id="tenant-access-email" :model-value="accessEmail" disabled />
          </AppField>
          <AppSwitch v-if="editing" v-model="isActive" name="tenant-active" label="Activo: su equipo puede iniciar sesión" />
        </div>
      </AppCard>

      <AppCard v-if="!editing" title="Administrador" subtitle="Con este acceso entra el dueño del negocio y crea a su equipo.">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre completo" name="tenant-admin-name" required :error="error('admin_name')">
            <AppInput id="tenant-admin-name" v-model="adminName" icon="icon-[solar--user-linear]" autocomplete="off" placeholder="María Fernanda Ospino" />
          </AppField>
          <AppField label="Correo" name="tenant-email" required hint="Es el correo del negocio y con el que entra el administrador." :error="error('email')">
            <AppInputEmail id="tenant-email" v-model="email" autocomplete="off" placeholder="maria@correo.com" />
          </AppField>
          <AppField label="Contraseña" name="tenant-password" required hint="Mínimo 8 caracteres. Compártela con el dueño." :error="error('password')">
            <AppInputPassword id="tenant-password" v-model="password" autocomplete="new-password" strength />
          </AppField>
        </div>
      </AppCard>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
