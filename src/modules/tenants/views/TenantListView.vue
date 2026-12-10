<script setup>
import { AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { TenantContact, TenantIdentity } from '@/modules/tenants/components'
import { useTenantList } from '@/modules/tenants/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, canUpdate, headerAction, statusOptions, filtered, clearFilters,
} = useTenantList()
</script>

<template>
  <AppPageHeader eyebrow="Plataforma" title="Negocios" description="Cada negocio tiene su propia base de datos y su equipo." :action="headerAction" />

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
      <AppInputSearch v-model="search" placeholder="Buscar por nombre, NIT o correo" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.active" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <TenantIdentity :name="data.name" :detail="data.documentLabel" />
    </template>
    <template #cell-contact="{ data }">
      <TenantContact :phone="data.phoneLabel" :email="data.email" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <TenantIdentity :name="item.name" :detail="item.documentLabel" size="md" class="flex-1" />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
      <TenantContact :phone="item.phoneLabel" :email="item.email" class="mt-3" />
      <div class="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
        <span class="truncate text-caption text-muted-foreground">{{ item.cardDetail }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>

    <template #list="{ item }">
      <TenantIdentity :name="item.name" :detail="item.documentLabel" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </span>
    </template>
  </AppDataView>
</template>
