<script setup>
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch } from '@/components/ui/inputs'
import { RoleIdentity } from '@/modules/rolesAndPermissions/components'
import { useRoleList } from '@/modules/rolesAndPermissions/composables'

const {
  search, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, headerAction, filtered, clearFilters,
} = useRoleList()
</script>

<template>
  <AppPageHeader eyebrow="Ajustes" title="Roles" description="Cada rol agrupa los permisos que recibe un usuario." :action="headerAction" />

  <AppDataView
    :row-to="(row) => row.openTo"
    row-label="Editar"
    row-icon="icon-[solar--pen-linear]"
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
      <AppInputSearch v-model="search" placeholder="Buscar rol" />
    </template>

    <template #cell-name="{ data }">
      <RoleIdentity :name="data.name" />
    </template>
    <template #cell-permissionsLabel="{ data }">
      <AppBadge :label="data.permissionsLabel" tone="neutral" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <RoleIdentity :name="item.name" :detail="item.permissionsLabel" size="md" class="flex-1" />
      </div>
    </template>

    <template #list="{ item }">
      <RoleIdentity :name="item.name" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge :label="item.permissionsLabel" tone="neutral" />
      </span>
    </template>
  </AppDataView>
</template>
