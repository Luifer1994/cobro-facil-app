<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppDataView } from '@/components/ui/data'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppChip, AppDateRangeFilter, AppSelect } from '@/components/ui/inputs'
import { useCashHistory } from '@/modules/cashSessions/composables'

const {
  filters, filtered, clearFilters, isLoading, isFetching, today, presets, range, people, onlyDifferences, columns, rows, summaryLabel,
  layout, pagination, setPage, hasMore, loadMore,
} = useCashHistory()
</script>

<template>
  <AppPageHeader eyebrow="Liquidación" title="Historial de cajas" description="Cada caja liquidada: lo que debía entregar, lo que entregó y si cuadró.">
    <AppButton label="Hoy" icon="icon-[solar--calculator-linear]" variant="outline" :to="{ name: 'settlement' }" collapse />
  </AppPageHeader>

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
    empty-title="Sin cajas en estas fechas"
    empty-description="Cambia el rango o la persona."
    @page-change="setPage"
    @load-more="loadMore"
    @clear-filters="clearFilters"
  >
    <template #filters>
      <AppDateRangeFilter v-model="range" :today="today" :presets="presets" />
      <AppSelect v-model="filters.user_id" :options="people" size="sm" placeholder="Todas las personas" aria-label="Persona" class="shrink-0" />
      <AppChip label="Solo con diferencia" icon="icon-[solar--danger-triangle-linear]" :selected="onlyDifferences" @click="onlyDifferences = !onlyDifferences" />
    </template>

    <template #cell-collector="{ data }">
      <RouterLink :to="data.to" class="font-semibold hover:underline">{{ data.collector }}</RouterLink>
    </template>
    <template #cell-difference="{ data }">
      <AppBadge :label="data.badge.label" :tone="data.badge.tone" />
    </template>

    <template #card="{ item }">
      <RouterLink :to="item.to" class="flex flex-col gap-2">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <b class="block truncate">{{ item.collector }}</b>
            <span class="text-caption text-muted-foreground">{{ item.dayLabel }} · {{ item.hours }}</span>
          </div>
          <AppBadge :label="item.badge.label" :tone="item.badge.tone" />
        </div>
        <div class="flex justify-between text-body-sm"><span class="text-muted-foreground">Debía entregar</span><b class="tabular-nums">{{ item.expectedLabel }}</b></div>
        <div class="flex justify-between text-body-sm"><span class="text-muted-foreground">Entregó</span><b class="tabular-nums">{{ item.countedLabel }}</b></div>
        <p v-if="item.note" class="text-caption text-muted-foreground">{{ item.note }}</p>
      </RouterLink>
    </template>

    <template #list="{ item }">
      <RouterLink :to="item.to" class="flex min-w-0 flex-1 flex-col">
        <b class="truncate text-body-sm">{{ item.collector }}</b>
        <span class="truncate text-caption text-muted-foreground">{{ item.dayLabel }} · {{ item.hours }} · entregó {{ item.countedLabel }}</span>
      </RouterLink>
      <AppBadge :label="item.badge.label" :tone="item.badge.tone" />
    </template>
  </AppDataView>
</template>
