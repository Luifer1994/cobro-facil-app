<script setup>
import { AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { CollectionRouteIdentity } from '@/modules/collectionRoutes/components'
import { useCollectionRouteList } from '@/modules/collectionRoutes/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, canUpdate, headerAction, statusOptions, filtered, clearFilters,
} = useCollectionRouteList()
</script>

<template>
  <AppPageHeader eyebrow="Cobro" title="Rutas" description="Zonas de cobro, cuánto se puede prestar en cada una y quién las recorre." :action="headerAction" />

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
      <AppInputSearch v-model="search" placeholder="Buscar ruta" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.active" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <CollectionRouteIdentity :name="data.name" :dot="data.dot" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <CollectionRouteIdentity :name="item.name" :dot="item.dot" :detail="item.collectorsLabel" class="flex-1" />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="text-body-sm text-muted-foreground">En la calle: {{ item.maxPortfolioLabel }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>

    <template #list="{ item }">
      <CollectionRouteIdentity :name="item.name" :dot="item.dot" :detail="item.collectorsLabel" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </span>
    </template>
  </AppDataView>
</template>
