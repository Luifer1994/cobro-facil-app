<script setup>
import { AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useClientList } from '@/modules/clients/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, canUpdate, headerAction, statusOptions, filtered, clearFilters,
} = useClientList()
</script>

<template>
  <AppPageHeader eyebrow="Cobro" title="Clientes" description="A quién se le presta: sus datos y dónde vive. Un cliente puede tener créditos en varias rutas." :action="headerAction" />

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
      <AppInputSearch v-model="search" placeholder="Nombre, cédula o celular" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.blocked" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <ClientIdentity :name="data.name" :photo="data.photo_url" :to="data.showTo" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <ClientIdentity :name="item.name" :photo="item.photo_url" :detail="item.detail" :to="item.showTo" class="flex-1" />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="min-w-0 truncate text-body-sm text-muted-foreground">{{ item.phoneLabel }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>

    <template #list="{ item }">
      <ClientIdentity :name="item.name" :photo="item.photo_url" :detail="`${item.detail} · ${item.phoneLabel}`" :to="item.showTo" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge v-if="item.is_blocked" :label="item.status.label" :tone="item.status.tone" dot />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </span>
    </template>
  </AppDataView>
</template>
