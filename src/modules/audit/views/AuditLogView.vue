<script setup>
import { AppDataView } from '@/components/ui/data'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppChip, AppDateRangeFilter, AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { useAuditLog } from '@/modules/audit/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summaryLabel, empty, isLoading, isFetching,
  filtered, clearFilters, today, presets, period, categoryChips, setCategory, peopleOptions, routeOptions, viaOptions, eyebrow,
} = useAuditLog()

const toneDot = { success: 'bg-success-soft text-success', danger: 'bg-danger-soft text-danger', warning: 'bg-warning-soft text-warning', accent: 'bg-accent-soft text-accent-soft-foreground', info: 'bg-info-soft text-info', neutral: 'bg-muted text-foreground' }
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Bitácora" description="Nada se borra: cada cobro, crédito, anulación y cambio queda con quién, cuándo y por qué." />

  <div class="-mx-3 mb-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:-mx-4 sm:px-4 md:mx-0 md:flex-wrap md:px-0">
    <AppChip
      v-for="chip in categoryChips"
      :key="chip.value ?? 'all'"
      :label="chip.count === undefined ? chip.label : `${chip.label} · ${chip.count}`"
      :selected="filters.category === chip.value"
      @click="setCategory(chip.value)"
    />
  </div>

  <AppDataView
    v-model:layout="layout"
    :row-to="(row) => row.to"
    row-label="Abrir"
    :items="rows"
    :columns="columns"
    :pagination="pagination"
    :loading="isLoading"
    :fetching="isFetching"
    :has-more="hasMore"
    :fetching-more="isFetching"
    :summary="summaryLabel"
    :filtered="filtered"
    :empty-title="empty.title"
    :empty-description="empty.text"
    @page-change="setPage"
    @load-more="loadMore"
    @clear-filters="clearFilters"
  >
    <template #toolbar>
      <AppInputSearch v-model="search" placeholder="Buscar: cliente, crédito, motivo, persona…" />
    </template>
    <template #filters>
      <AppDateRangeFilter v-model="period" :today="today" :presets="presets" />
      <AppSelect v-model="filters.user_id" :options="peopleOptions" size="sm" placeholder="Todas las personas" aria-label="Persona" class="shrink-0" />
      <AppSelect v-if="routeOptions.length" v-model="filters.route_id" :options="routeOptions" size="sm" placeholder="Todas las rutas" aria-label="Ruta" class="shrink-0" />
      <AppSelect v-model="filters.via" :options="viaOptions" size="sm" placeholder="Todo origen" aria-label="Origen" class="shrink-0" />
    </template>

    <template #cell-when="{ data }">
      <span class="flex flex-col whitespace-nowrap">
        <b class="text-body-sm">{{ data.hour }}</b>
        <span class="text-caption text-muted-foreground">{{ data.day }}</span>
      </span>
    </template>
    <template #cell-what="{ data }">
      <span class="flex min-w-0 items-start gap-3">
        <span :class="['grid size-9 shrink-0 place-items-center rounded-full', toneDot[data.tone]]"><span :class="[data.icon, 'size-[18px]']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col gap-0.5">
          <span class="text-body-sm"><b>{{ data.who }}</b> {{ data.summary }}</span>
          <span v-if="data.detail" class="text-caption text-muted-foreground">{{ data.detail }}</span>
          <span v-if="data.changeList.length > 3" class="mt-1 flex flex-col gap-0.5 text-caption">
            <span v-for="change in data.changeList" :key="change.label"><b>{{ change.label }}:</b> {{ change.from }} → {{ change.to }}</span>
          </span>
        </span>
      </span>
    </template>
    <template #cell-category="{ data }">
      <AppBadge :label="data.category_label" />
    </template>
    <template #cell-origin="{ data }">
      <AppBadge v-if="data.origin" :label="data.origin.label" :tone="data.origin.tone" />
      <span v-else class="text-caption text-muted-foreground">Con señal</span>
    </template>

    <template #card="{ item }">
      <div class="flex items-start gap-3">
        <span :class="['grid size-10 shrink-0 place-items-center rounded-full', toneDot[item.tone]]"><span :class="[item.icon, 'size-5']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col gap-0.5">
          <span class="text-body-sm"><b>{{ item.who }}</b> {{ item.summary }}</span>
          <span v-if="item.detail" class="text-caption text-muted-foreground">{{ item.detail }}</span>
        </span>
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <span class="text-caption text-muted-foreground">{{ item.when }}</span>
        <AppBadge :label="item.category_label" />
        <AppBadge v-if="item.origin" :label="item.origin.label" :tone="item.origin.tone" />
      </div>
    </template>

    <template #list="{ item }">
      <span class="flex min-w-0 flex-1 items-start gap-3">
        <span :class="['grid size-9 shrink-0 place-items-center rounded-full', toneDot[item.tone]]"><span :class="[item.icon, 'size-[18px]']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col gap-0.5">
          <span class="text-body-sm"><b>{{ item.who }}</b> {{ item.summary }}</span>
          <span v-if="item.detail" class="line-clamp-2 text-caption text-muted-foreground">{{ item.detail }}</span>
          <span class="flex flex-wrap items-center gap-1.5 text-caption text-muted-foreground">
            {{ item.when }}
            <AppBadge v-if="item.origin" :label="item.origin.label" :tone="item.origin.tone" />
          </span>
        </span>
      </span>
    </template>
  </AppDataView>
</template>
