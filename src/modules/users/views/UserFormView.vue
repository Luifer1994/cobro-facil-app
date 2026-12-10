<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckboxGroup, AppInput, AppInputDocument, AppInputEmail, AppInputMoney, AppInputPassword, AppInputTel, AppSelect, AppSwitch } from '@/components/ui/inputs'
import { useUserForm } from '@/modules/users/composables'

const {
  loading, title, description, dataSubtitle, passwordHint, submitLabel, editing, inTenant,
  name, email, phone, documentNumber, password, roleId, isActive,
  routeIds, dailyBase, loanLimit, canChangeInterest, requirePaymentPhoto,
  roleOptions, routeOptions, error, saving, save, cancel,
} = useUserForm()
</script>

<template>
  <AppPageHeader eyebrow="Usuarios" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Datos" :subtitle="dataSubtitle">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre completo" name="user-name" required :error="error('name')">
            <AppInput id="user-name" v-model="name" icon="icon-[solar--user-linear]" autocomplete="name" placeholder="María Fernanda Ospino" />
          </AppField>
          <AppField label="Celular" name="user-phone" :required="inTenant" :error="error('phone')">
            <AppInputTel id="user-phone" v-model="phone" />
          </AppField>
          <AppField label="Correo" name="user-email" :required="!inTenant" :hint="inTenant ? 'Opcional.' : ''" :error="error('email')">
            <AppInputEmail id="user-email" v-model="email" placeholder="maria@correo.com" />
          </AppField>
          <AppField label="Cédula" name="user-document" hint="Opcional." :error="error('document_number')">
            <AppInputDocument id="user-document" v-model="documentNumber" />
          </AppField>
        </div>
      </AppCard>

      <AppCard title="Acceso" subtitle="La contraseña y el rol definen qué puede hacer.">
        <div class="flex flex-col gap-4">
          <AppField label="Contraseña" name="user-password" :required="!editing" :hint="passwordHint" :error="error('password')">
            <AppInputPassword id="user-password" v-model="password" autocomplete="new-password" strength />
          </AppField>
          <AppField label="Rol" name="user-role" required :error="error('role_id')">
            <AppSelect id="user-role" v-model="roleId" :options="roleOptions" placeholder="Elige un rol" />
          </AppField>
          <AppSwitch v-model="isActive" name="user-active" label="Puede iniciar sesión" />
        </div>
      </AppCard>

      <AppCard v-if="inTenant" title="Cobro en la calle" subtitle="Solo aplica si sale a cobrar: sus rutas, la base del día y sus límites." class="xl:col-span-2">
        <div class="grid gap-6 lg:grid-cols-2">
          <AppField label="Rutas" name="user-routes" :error="error('route_ids')">
            <AppCheckboxGroup v-if="routeOptions.length" v-model="routeIds" :options="routeOptions" name="user-routes" :columns="2" />
            <p v-else class="text-body-sm text-muted-foreground">Aún no hay rutas activas. Créalas en Rutas.</p>
          </AppField>
          <div class="flex flex-col gap-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <AppField label="Base diaria" name="user-base" hint="Efectivo con el que sale." :error="error('daily_base')">
                <AppInputMoney id="user-base" v-model="dailyBase" />
              </AppField>
              <AppField label="Tope por préstamo" name="user-loan-limit" hint="Vacío = sin tope." :error="error('loan_limit')">
                <AppInputMoney id="user-loan-limit" v-model="loanLimit" />
              </AppField>
            </div>
            <AppSwitch v-model="canChangeInterest" name="user-change-interest" label="Puede cambiar el interés al prestar" />
            <AppSwitch v-model="requirePaymentPhoto" name="user-payment-photo" label="Foto obligatoria en cada pago" />
          </div>
        </div>
      </AppCard>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
