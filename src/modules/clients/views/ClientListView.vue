<script setup>
import { AppScore } from '@/components/ui/cobro'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useClientList } from '@/modules/clients/composables'
import { documentName } from '@/lib/country'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, headerAction, statusOptions, scoreOptions, filtered, clearFilters,
} = useClientList()
</script>

<template>
  <AppPageHeader eyebrow="Cobro" title="Clientes" description="A quién se le presta: sus datos y dónde vive. Un cliente puede tener créditos en varias rutas." :action="headerAction" />

  <AppDataView
    :row-to="(row) => row.showTo"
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
      <AppInputSearch v-model="search" :placeholder="`Nombre, ${documentName()} o celular`" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.score" :options="scoreOptions" size="sm" placeholder="Todos los puntajes" aria-label="Filtrar por puntaje" class="shrink-0" />
      <AppSelect v-model="filters.blocked" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <ClientIdentity :name="data.name" :photo="data.photo_url" :to="data.showTo" />
    </template>
    <template #cell-score="{ data }">
      <span class="flex items-center gap-2.5">
        <AppScore v-if="data.pay_score" :value="data.pay_score" />
        <span v-else class="inline-grid size-7.5 place-items-center rounded-[10px] bg-muted text-caption text-muted-foreground">—</span>
        <span class="flex min-w-0 flex-col">
          <b class="truncate text-body-sm">{{ data.scoreLabel }}</b>
          <span class="truncate text-caption text-muted-foreground">{{ data.scoreDetail }}</span>
        </span>
      </span>
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <ClientIdentity :name="item.name" :photo="item.photo_url" :detail="item.detail" :to="item.showTo" class="flex-1" />
        <AppScore v-if="item.pay_score" :value="item.pay_score" />
      </div>
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="min-w-0 truncate text-body-sm text-muted-foreground">{{ item.phoneLabel }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>

    <template #list="{ item }">
      <ClientIdentity :name="item.name" :photo="item.photo_url" :detail="`${item.detail} · ${item.phoneLabel}`" :to="item.showTo" />
      <span class="flex shrink-0 items-center gap-2">
        <AppScore v-if="item.pay_score" :value="item.pay_score" />
        <AppBadge v-if="item.is_blocked" :label="item.status.label" :tone="item.status.tone" dot />
      </span>
    </template>
  </AppDataView>
</template>
