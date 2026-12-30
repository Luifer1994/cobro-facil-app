<script setup>
import { AppDataView } from '@/components/ui/data'
import { AppBadge } from '@/components/ui/display'
import { AppChip, AppInputSearch } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useRoutePaymentTab } from '@/modules/collectionRoutes/composables'
import { documentName } from '@/lib/country'

// Cobros de una ruta en el periodo de arriba (sin periodo, todos). Cada fila abre su recibo.
const props = defineProps({ routeId: { type: String, required: true }, period: { type: Object, default: null } })
const emit = defineEmits(['total'])
const {
  search, filters, rows, columns, statusOptions, setStatus, layout, pagination, setPage, hasMore, loadMore,
  summaryLabel, empty, isLoading, isFetching, filtered, clearFilters,
} = useRoutePaymentTab(props, emit)
</script>

<template>
  <AppDataView
    v-model:layout="layout"
    :row-to="(row) => row.showTo"
    row-label="Ver el recibo"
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
      <AppInputSearch v-model="search" :placeholder="`Cliente o ${documentName()}`" />
    </template>
    <template #filters>
      <AppChip v-for="option in statusOptions" :key="option.value" :label="option.label" :selected="filters.status === option.value" class="shrink-0" @click="setStatus(option.value)" />
    </template>

    <template #cell-client="{ data }">
      <ClientIdentity :name="data.client?.name ?? ''" :detail="data.detail" />
    </template>
    <template #cell-amountLabel="{ data }">
      <span class="flex flex-col">
        <b class="tabular-nums" :class="data.status === 'voided' && 'line-through opacity-60'">{{ data.amountLabel }}</b>
        <span :class="['text-caption', data.far ? 'text-danger' : 'text-muted-foreground']">{{ data.place }}</span>
      </span>
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.statusLabel" :tone="data.statusTone" dot />
    </template>

    <template #card="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :detail="item.detail" />
      <div class="mt-3 flex items-end justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <span class="text-caption text-muted-foreground">{{ item.whenLabel }} · {{ item.methodLabel }}</span>
          <b class="font-display text-heading-md tabular-nums" :class="item.status === 'voided' && 'line-through opacity-60'">{{ item.amountLabel }}</b>
        </div>
        <AppBadge :label="item.statusLabel" :tone="item.statusTone" dot />
      </div>
      <span :class="['mt-2 block text-caption', item.far ? 'text-danger' : 'text-muted-foreground']">{{ item.place }}</span>
    </template>

    <template #list="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :detail="`${item.whenLabel} · ${item.methodLabel}`" />
      <span class="flex shrink-0 flex-col items-end gap-1">
        <b class="tabular-nums" :class="item.status === 'voided' && 'line-through opacity-60'">{{ item.amountLabel }}</b>
        <AppBadge v-if="item.status === 'voided'" label="Anulado" tone="danger" />
      </span>
    </template>
  </AppDataView>
</template>
