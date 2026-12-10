<script setup>
import { AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { UserIdentity } from '@/modules/users/components'
import { useUserList } from '@/modules/users/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty, description,
  isLoading, isFetching, canUpdate, headerAction, roleOptions, statusOptions, filtered, clearFilters,
} = useUserList()
</script>

<template>
  <AppPageHeader eyebrow="Ajustes" title="Usuarios" :description="description" :action="headerAction" />

  <AppDataView
    v-model:layout="layout"
    :items="rows"
    :columns="columns"
    :pagination="pagination"
    :loading="isLoading"
    :fetching="isFetching"
    :has-more="hasMore"
    :fetching-more="isFetching"
    :summary="summary"
    :filtered="filtered"
    :empty-title="empty.title"
    :empty-description="empty.text"
    @page-change="setPage"
    @load-more="loadMore"
    @clear-filters="clearFilters"
  >
    <template #toolbar>
      <AppInputSearch v-model="search" placeholder="Buscar por nombre, celular, cédula o correo" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.role_id" :options="roleOptions" size="sm" placeholder="Todos los roles" aria-label="Filtrar por rol" class="shrink-0" />
      <AppSelect v-model="filters.active" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <UserIdentity :name="data.name" :detail="data.contact" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <UserIdentity :name="item.name" :detail="item.contact" size="md" class="flex-1" />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="text-body-sm text-muted-foreground">{{ item.roleName }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>

    <template #list="{ item }">
      <UserIdentity :name="item.name" :detail="item.roleName" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </span>
    </template>
  </AppDataView>
</template>
