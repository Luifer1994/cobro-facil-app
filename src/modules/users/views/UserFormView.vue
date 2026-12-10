<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputEmail, AppInputPassword, AppSelect, AppSwitch } from '@/components/ui/inputs'
import { useUserForm } from '@/modules/users/composables'

const {
  loading, title, description, passwordHint, submitLabel, editing,
  name, email, password, roleId, isActive, roleOptions, error, saving, save, cancel,
} = useUserForm()
</script>

<template>
  <AppPageHeader eyebrow="Usuarios" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Datos" subtitle="Cómo aparece y con qué correo inicia sesión.">
        <div class="flex flex-col gap-5">
          <AppField label="Nombre completo" name="user-name" required :error="error('name')">
            <AppInput id="user-name" v-model="name" icon="icon-[solar--user-linear]" autocomplete="name" placeholder="María Fernanda Ospino" />
          </AppField>
          <AppField label="Correo" name="user-email" required :error="error('email')">
            <AppInputEmail id="user-email" v-model="email" placeholder="maria@correo.com" />
          </AppField>
        </div>
      </AppCard>

      <AppCard title="Acceso" subtitle="La contraseña y el rol definen qué puede hacer.">
        <div class="flex flex-col gap-5">
          <AppField label="Contraseña" name="user-password" :required="!editing" :hint="passwordHint" :error="error('password')">
            <AppInputPassword id="user-password" v-model="password" autocomplete="new-password" strength />
          </AppField>
          <AppField label="Rol" name="user-role" required :error="error('role_id')">
            <AppSelect id="user-role" v-model="roleId" :options="roleOptions" placeholder="Elige un rol" />
          </AppField>
          <AppSwitch v-model="isActive" name="user-active" label="Puede iniciar sesión" />
        </div>
      </AppCard>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
