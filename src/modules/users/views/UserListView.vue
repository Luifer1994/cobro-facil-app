<script setup>
import { AppAvatar, AppBadge, AppButton, AppCard, AppPageHeader, AppPaginator, AppSearch, AppTable } from '@/components/ui'
import { useUserList } from '@/modules/users/composables'

const {
  search, rows, columns, total, perPage, summary, empty, isLoading, isError,
  page, lastPage, prev, next, canCreate, canUpdate, createTo,
} = useUserList()
</script>

<template>
  <div class="page-stack">
    <AppPageHeader title="Usuarios" description="Quién entra a este negocio y con qué rol.">
      <template #actions>
        <AppButton v-if="canCreate" :to="createTo" label="Nuevo usuario" icon="pi pi-plus" />
      </template>
    </AppPageHeader>

    <AppCard flush>
      <template #header>
        <div class="list-search"><AppSearch v-model="search" placeholder="Buscar por nombre o correo" /></div>
        <span class="muted list-count">{{ summary }}</span>
      </template>

      <AppTable :columns="columns" :rows="rows" :loading="isLoading" :error="isError" :empty-title="empty.title" :empty-text="empty.text" empty-icon="pi pi-users">
        <template #name="{ row }">
          <span class="person">
            <AppAvatar :name="row.name" size="sm" />
            <span class="person__text">
              <strong>{{ row.name }}</strong>
              <small>{{ row.email }}</small>
            </span>
          </span>
        </template>
        <template #role="{ row }">{{ row.roleName }}</template>
        <template #status="{ row }">
          <AppBadge :value="row.status.label" :severity="row.status.severity" />
        </template>
        <template #actions="{ row }">
          <AppButton v-if="canUpdate" :to="row.editTo" icon="pi pi-pencil" text severity="secondary" size="small" :aria-label="`Editar ${row.name}`" />
        </template>
        <template #empty>
          <AppButton v-if="canCreate" :to="createTo" label="Nuevo usuario" icon="pi pi-plus" outlined />
        </template>
      </AppTable>

      <AppPaginator :page="page" :last-page="lastPage" :per-page="perPage" :total="total" @prev="prev" @next="next" />
    </AppCard>
  </div>
</template>

<style scoped>
.list-search { flex: 1; max-width: 22rem; }
.list-count { font-size: 0.85rem; }
.person { display: flex; align-items: center; gap: 0.7rem; min-width: 0; }
.person__text { display: grid; min-width: 0; line-height: 1.3; }
.person__text strong { font-weight: 600; }
.person__text small { color: var(--muted); font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; }
</style>
