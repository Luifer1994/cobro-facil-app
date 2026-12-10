<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckbox, AppInput } from '@/components/ui/inputs'
import { useRoleForm } from '@/modules/rolesAndPermissions/composables'

const { loading, title, description, submitLabel, locked, name, permissionGroups, selectionLabel, toggle, toggleGroup, error, saving, save, cancel } = useRoleForm()
</script>

<template>
  <AppPageHeader eyebrow="Roles" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <AppAlert v-if="locked" tone="warning" title="Rol protegido">
      El super-admin siempre tiene todos los permisos y no se edita.
    </AppAlert>

    <AppCard title="Rol" subtitle="Un nombre que el equipo reconozca.">
      <AppField label="Nombre" name="role-name" required :error="error('name')">
        <AppInput id="role-name" v-model="name" icon="icon-[solar--shield-check-linear]" placeholder="Ej. Cobrador" :disabled="locked" />
      </AppField>
    </AppCard>

    <AppCard title="Permisos" subtitle="Marca lo que puede hacer quien tenga este rol.">
      <template #actions><AppBadge :label="selectionLabel" tone="success" dot /></template>
      <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <AppCard v-for="group in permissionGroups" :key="group.key" tone="muted" padding="sm">
          <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-3">
              <AppCheckbox :model-value="group.all" :indeterminate="group.some" :label="group.label" :disabled="locked" class="font-semibold" @update:model-value="toggleGroup(group.key, $event)" />
              <span class="text-caption text-muted-foreground tabular-nums">{{ group.counter }}</span>
            </div>
            <div class="flex flex-col gap-2.5 border-t border-border pt-3">
              <AppCheckbox
                v-for="permission in group.permissions"
                :key="permission.id"
                :model-value="permission.checked"
                :label="permission.label"
                :disabled="locked"
                @update:model-value="toggle(permission.id, $event)"
              />
            </div>
          </div>
        </AppCard>
      </div>
      <p v-if="error('permission_ids')" class="mt-3 flex items-center gap-1.5 text-caption font-semibold text-danger" role="alert">
        <span class="icon-[solar--danger-circle-linear] size-4" aria-hidden="true" />{{ error('permission_ids') }}
      </p>
    </AppCard>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave v-if="!locked" type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
