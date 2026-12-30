<script setup>
import { AppDataView } from '@/components/ui/data'
import { AppBadge, AppPageHeader, AppStatCard } from '@/components/ui/display'
import { AppChip, AppDatePicker, AppInputSearch } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { usePaymentList } from '@/modules/payments/composables'
import { documentName } from '@/lib/country'

const {
  search, filters, date, maxDate, rows, kpis, columns, statusOptions, setStatus, methodOptions, setMethod, layout, pagination, setPage, hasMore, loadMore,
  summaryLabel, empty, isLoading, isFetching, filtered, clearFilters, eyebrow,
} = usePaymentList()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Pagos" description="Lo que se cobró en la ruta, día por día." />

  <div v-if="kpis.length" class="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
    <AppStatCard v-for="kpi in kpis" :key="kpi.label" :label="kpi.label" :value="kpi.value"><span class="text-caption text-muted-foreground">{{ kpi.note }}</span></AppStatCard>
  </div>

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
    :summary="summaryLabel"
    :filtered="filtered"
    :empty-title="empty.title"
    :empty-description="empty.text"
    @page-change="setPage"
    @load-more="loadMore"
    @clear-filters="clearFilters"
  >
    <template #toolbar>
      <AppInputSearch v-model="search" :placeholder="`Cliente, ${documentName()} o número de crédito`" class="min-w-0 flex-1" />
      <AppDatePicker v-model="date" :max-date="maxDate" class="w-40" />
    </template>
    <template #filters>
      <AppChip v-for="option in statusOptions" :key="option.value" :label="option.label" :selected="filters.status === option.value" @click="setStatus(option.value)" />
      <AppChip v-for="option in methodOptions" :key="option.value" :label="option.label" :selected="filters.payment_method_id === option.value" @click="setMethod(option.value)" />
    </template>

    <template #cell-client="{ data }">
      <ClientIdentity :name="data.client?.name ?? ''" :photo="data.client?.photo_url" :detail="data.detail" :to="data.showTo" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.statusLabel" :tone="data.statusTone" dot />
    </template>

    <template #card="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="item.detail" :to="item.showTo" />
      <div class="mt-3 flex items-end justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <span class="text-caption text-muted-foreground">{{ item.methodLabel }} · {{ item.timeLabel }}</span>
          <b class="font-display text-heading-md tabular-nums">{{ item.amountLabel }}</b>
        </div>
        <AppBadge :label="item.statusLabel" :tone="item.statusTone" dot />
      </div>
      <p :class="['mt-2 text-caption', item.far ? 'text-warning' : 'text-muted-foreground']">{{ item.place }}</p>
    </template>

    <template #list="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="`${item.timeLabel} · ${item.methodLabel}`" :to="item.showTo" />
      <div class="flex flex-col items-end gap-1">
        <b :class="['font-display tabular-nums', item.status === 'voided' && 'text-muted-foreground line-through']">{{ item.amountLabel }}</b>
      </div>
    </template>
  </AppDataView>
</template>
