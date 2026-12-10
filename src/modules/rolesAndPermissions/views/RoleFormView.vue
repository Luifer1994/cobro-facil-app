<script setup>
import { AppButton, AppCheckbox, AppForm, AppFormField, AppFormSection, AppInput, AppPageHeader } from '@/components/ui'
import { useRoleForm } from '@/modules/rolesAndPermissions/composables'

const { title, description, submitLabel, name, permissionGroups, selectionLabel, toggle, toggleGroup, error, saving, save, cancel } = useRoleForm()
</script>

<template>
  <div class="page-stack">
    <AppPageHeader :title="title" :description="description" />

    <AppForm @submit="save">
      <AppFormSection title="Rol" description="Un nombre que el equipo reconozca.">
        <AppFormField label="Nombre" required :error="error('name')">
          <AppInput v-model="name" placeholder="Ej. Cajero" />
        </AppFormField>
      </AppFormSection>

      <AppFormSection title="Permisos" :description="`Marca lo que puede hacer. ${selectionLabel}.`">
        <div class="perms">
          <article v-for="group in permissionGroups" :key="group.key" class="perms__group">
            <header class="perms__head">
              <AppCheckbox :label="group.label" :model-value="group.all" :indeterminate="group.some" @update:model-value="toggleGroup(group.key, $event)" />
              <span class="perms__counter">{{ group.counter }}</span>
            </header>
            <div class="perms__list">
              <AppCheckbox
                v-for="permission in group.permissions"
                :key="permission.id"
                :label="permission.label"
                :description="permission.name"
                :model-value="permission.checked"
                @update:model-value="toggle(permission.id, $event)"
              />
            </div>
          </article>
        </div>
        <small v-if="error('permission_ids')" class="perms__error"><i class="pi pi-exclamation-circle" aria-hidden="true" /> {{ error('permission_ids') }}</small>
      </AppFormSection>

      <template #actions>
        <AppButton type="button" label="Cancelar" text severity="secondary" @click="cancel" />
        <AppButton type="submit" :label="submitLabel" icon="pi pi-check" :loading="saving" />
      </template>
    </AppForm>
  </div>
</template>

<style scoped>
.perms { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); }
.perms__group { border: 1px solid var(--line); border-radius: var(--r-md); background: var(--surface-2); }
.perms__head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.55rem 0.85rem; border-bottom: 1px solid var(--line); font-weight: 600; }
.perms__counter { color: var(--muted); font-size: 0.78rem; font-variant-numeric: tabular-nums; }
.perms__list { display: grid; gap: 0.1rem; padding: 0.5rem 0.85rem 0.65rem; }
.perms__error { display: flex; align-items: center; gap: 0.35rem; color: var(--danger); font-size: 0.8rem; }
</style>
