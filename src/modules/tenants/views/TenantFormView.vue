<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputEmail, AppInputPassword, AppSwitch } from '@/components/ui/inputs'
import { useTenantForm } from '@/modules/tenants/composables'

const {
  loading, title, description, slug, submitLabel, editing,
  name, adminName, email, password, isActive, error, saving, save, cancel,
} = useTenantForm()
</script>

<template>
  <AppPageHeader eyebrow="Negocios" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Negocio" :subtitle="editing ? `Identificador: ${slug}` : 'El identificador se arma solo con el nombre.'">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre del negocio" name="tenant-name" required :error="error('name')">
            <AppInput id="tenant-name" v-model="name" icon="icon-[solar--shop-2-linear]" placeholder="Inversiones La Esperanza" />
          </AppField>
          <AppSwitch v-if="editing" v-model="isActive" name="tenant-active" label="Activo: su equipo puede iniciar sesión" />
        </div>
      </AppCard>

      <AppCard v-if="!editing" title="Administrador" subtitle="Con este acceso entra el dueño del negocio y crea a su equipo.">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre completo" name="tenant-admin-name" required :error="error('admin_name')">
            <AppInput id="tenant-admin-name" v-model="adminName" icon="icon-[solar--user-linear]" autocomplete="off" placeholder="María Fernanda Ospino" />
          </AppField>
          <AppField label="Correo" name="tenant-email" required :error="error('email')">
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
