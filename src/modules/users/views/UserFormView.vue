<script setup>
import { AppButton, AppForm, AppFormField, AppFormSection, AppInput, AppPageHeader, AppPassword, AppSelect, AppSwitch } from '@/components/ui'
import { useUserForm } from '@/modules/users/composables'

const {
  title, description, passwordHint, submitLabel, editing,
  name, email, password, roleId, isActive, roleOptions, error, saving, save, cancel,
} = useUserForm()
</script>

<template>
  <div class="page-stack">
    <AppPageHeader :title="title" :description="description" />

    <AppForm @submit="save">
      <AppFormSection title="Datos" description="Cómo aparece y con qué correo inicia sesión.">
        <AppFormField label="Nombre" required :error="error('name')">
          <AppInput v-model="name" autocomplete="name" placeholder="Ana Pérez" />
        </AppFormField>
        <AppFormField label="Correo" required :error="error('email')">
          <AppInput v-model="email" type="email" icon="pi pi-envelope" autocomplete="email" placeholder="ana@correo.com" />
        </AppFormField>
      </AppFormSection>

      <AppFormSection title="Acceso" description="La contraseña y el rol definen qué puede hacer.">
        <AppFormField label="Contraseña" :required="!editing" :hint="passwordHint" :error="error('password')">
          <AppPassword v-model="password" autocomplete="new-password" />
        </AppFormField>
        <AppFormField label="Rol" required :error="error('role_id')">
          <AppSelect v-model="roleId" :options="roleOptions" option-label="label" option-value="value" placeholder="Elige un rol" />
        </AppFormField>
        <AppFormField label="Usuario activo" hint="Si lo apagas, no podrá iniciar sesión." inline>
          <AppSwitch v-model="isActive" />
        </AppFormField>
      </AppFormSection>

      <template #actions>
        <AppButton type="button" label="Cancelar" text severity="secondary" @click="cancel" />
        <AppButton type="submit" :label="submitLabel" icon="pi pi-check" :loading="saving" />
      </template>
    </AppForm>
  </div>
</template>
