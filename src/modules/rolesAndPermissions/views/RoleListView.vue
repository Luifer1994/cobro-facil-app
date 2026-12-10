<script setup>
import { AppBadge, AppButton, AppCard, AppPageHeader, AppPaginator, AppTable } from '@/components/ui'
import { useRoleList } from '@/modules/rolesAndPermissions/composables'

const { rows, columns, total, perPage, summary, isLoading, isError, page, lastPage, prev, next, canCreate, canUpdate, createTo } = useRoleList()
</script>

<template>
  <div class="page-stack">
    <AppPageHeader title="Roles" description="Cada rol agrupa los permisos que recibe un usuario.">
      <template #actions>
        <AppButton v-if="canCreate" :to="createTo" label="Nuevo rol" icon="pi pi-plus" />
      </template>
    </AppPageHeader>

    <AppCard flush>
      <template #header>
        <strong class="list-title">Todos los roles</strong>
        <span class="muted list-count">{{ summary }}</span>
      </template>

      <AppTable :columns="columns" :rows="rows" :loading="isLoading" :error="isError" empty-title="Aún no hay roles" empty-text="Crea un rol para empezar a repartir permisos." empty-icon="pi pi-shield">
        <template #name="{ row }">
          <span class="role">
            <span class="role__icon"><i class="pi pi-shield" aria-hidden="true" /></span>
            <strong>{{ row.name }}</strong>
          </span>
        </template>
        <template #permissions="{ row }">
          <AppBadge :value="row.permissionsLabel" severity="secondary" />
        </template>
        <template #actions="{ row }">
          <AppButton v-if="canUpdate" :to="row.editTo" icon="pi pi-pencil" text severity="secondary" size="small" :aria-label="`Editar ${row.name}`" />
        </template>
        <template #empty>
          <AppButton v-if="canCreate" :to="createTo" label="Nuevo rol" icon="pi pi-plus" outlined />
        </template>
      </AppTable>

      <AppPaginator :page="page" :last-page="lastPage" :per-page="perPage" :total="total" @prev="prev" @next="next" />
    </AppCard>
  </div>
</template>

<style scoped>
.list-title { font-size: 0.92rem; }
.list-count { font-size: 0.85rem; }
.role { display: flex; align-items: center; gap: 0.7rem; }
.role__icon { display: grid; place-items: center; width: 1.9rem; height: 1.9rem; border-radius: 10px; background: var(--brand-soft); color: var(--brand); font-size: 0.85rem; }
.role strong { font-weight: 600; }
</style>
