<script setup>
import { AppLoanStatus } from '@/components/ui/cobro'
import { AppDataView } from '@/components/ui/data'
import { AppPageHeader, AppProgress, AppStatCard } from '@/components/ui/display'
import { AppChip, AppInputSearch } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useLoanList } from '@/modules/loans/composables'

const {
  search, filters, rows, kpis, columns, filterOptions, setFilter, layout, pagination, setPage, hasMore, loadMore,
  summaryLabel, empty, isLoading, isFetching, filtered, clearFilters, eyebrow, headerAction,
} = useLoanList()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Créditos" description="La cartera de la ruta en la que trabajas." :action="headerAction" />

  <div v-if="kpis.length" class="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
    <AppStatCard v-for="kpi in kpis" :key="kpi.label" :label="kpi.label" :value="kpi.value" />
  </div>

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
    <template #toolbar>
      <AppInputSearch v-model="search" placeholder="Cliente, cédula o número de crédito" />
    </template>
    <template #filters>
      <AppChip v-for="option in filterOptions" :key="option.value" :label="option.label" :selected="filters.filter === option.value" @click="setFilter(option.value)" />
    </template>

    <template #cell-client="{ data }">
      <ClientIdentity :name="data.client?.name ?? ''" :photo="data.client?.photo_url" :detail="data.terms" :to="data.showTo" />
    </template>
    <template #cell-progress="{ data }">
      <div class="flex min-w-32 flex-col gap-1">
        <AppProgress :value="data.progress" :label="data.progressLabel" class="h-1.5" />
        <span class="text-caption text-muted-foreground">{{ data.progressLabel }}</span>
      </div>
    </template>
    <template #cell-state="{ data }">
      <AppLoanStatus :status="data.state" />
    </template>

    <template #card="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="item.detail" :to="item.showTo" />
      <div class="mt-3 flex items-end justify-between gap-3">
        <div class="flex min-w-0 flex-col">
          <span class="text-caption text-muted-foreground">Saldo</span>
          <b class="font-display text-heading-md tabular-nums">{{ item.balanceLabel }}</b>
        </div>
        <AppLoanStatus :status="item.state" />
      </div>
      <AppProgress :value="item.progress" :label="item.progressLabel" class="mt-3 h-1.5" />
    </template>

    <template #list="{ item }">
      <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="`${item.code} · ${item.balanceLabel}`" :to="item.showTo" />
      <AppLoanStatus :status="item.state" />
    </template>
  </AppDataView>
</template>
