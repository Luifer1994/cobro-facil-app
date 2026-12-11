<script setup>
import { AppDataView } from '@/components/ui/data'
import { AppBadge } from '@/components/ui/display'
import { AppSelect } from '@/components/ui/inputs'
import { useRouteExpenseTab } from '@/modules/collectionRoutes/composables'

// Gastos de una ruta en el periodo de arriba (sin periodo, todos), por categoría y estado.
const props = defineProps({ routeId: { type: String, required: true }, period: { type: Object, default: null } })
const emit = defineEmits(['total'])
const {
  filters, rows, columns, statusOptions, categoryOptions, layout, pagination, setPage, hasMore, loadMore,
  summaryLabel, empty, isLoading, isFetching, filtered, clearFilters,
} = useRouteExpenseTab(props, emit)
</script>

<template>
  <AppDataView
    v-model:layout="layout"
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
    <template #filters>
      <AppSelect v-model="filters.expense_category_id" :options="categoryOptions" size="sm" placeholder="Todas las categorías" aria-label="Categoría" class="shrink-0" />
      <AppSelect v-model="filters.status" :options="statusOptions" size="sm" placeholder="Estado" aria-label="Estado" class="shrink-0" />
    </template>

    <template #cell-category="{ data }">
      <span class="flex min-w-0 items-center gap-3">
        <span class="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><span :class="[data.icon, 'size-[18px]']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col">
          <b class="truncate text-body-sm">{{ data.title }}</b>
          <span v-if="data.note" class="truncate text-caption text-muted-foreground">{{ data.note }}</span>
        </span>
      </span>
    </template>
    <template #cell-amount="{ data }">
      <b class="tabular-nums" :class="data.voided && 'line-through opacity-60'">{{ data.amount }}</b>
    </template>
    <template #cell-state="{ data }">
      <span class="flex items-center gap-2">
        <AppBadge :label="data.badge.label" :tone="data.badge.tone" />
        <a v-if="data.evidenceUrl" :href="data.evidenceUrl" target="_blank" rel="noopener" class="text-caption font-semibold text-primary underline-offset-2 hover:underline">Ver soporte</a>
      </span>
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-full bg-muted"><span :class="[item.icon, 'size-5']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-1 flex-col">
          <b class="truncate">{{ item.title }}</b>
          <span class="truncate text-caption text-muted-foreground">{{ item.who }} · {{ item.when }}</span>
        </span>
        <b class="font-display text-heading-sm tabular-nums" :class="item.voided && 'line-through opacity-60'">{{ item.amount }}</b>
      </div>
      <div class="mt-3 flex items-center justify-between gap-3">
        <span class="truncate text-caption text-muted-foreground">{{ item.methods }}</span>
        <AppBadge :label="item.badge.label" :tone="item.badge.tone" />
      </div>
    </template>

    <template #list="{ item }">
      <span class="flex min-w-0 items-center gap-3">
        <span class="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><span :class="[item.icon, 'size-[18px]']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col">
          <b class="truncate text-body-sm">{{ item.title }}</b>
          <span class="truncate text-caption text-muted-foreground">{{ item.subtitle }}</span>
        </span>
      </span>
      <b class="shrink-0 tabular-nums" :class="item.voided && 'line-through opacity-60'">{{ item.amount }}</b>
    </template>
  </AppDataView>
</template>
