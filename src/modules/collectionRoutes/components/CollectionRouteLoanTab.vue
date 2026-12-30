<script setup>
import { AppLoanStatus } from '@/components/ui/cobro'
import { AppDataView } from '@/components/ui/data'
import { AppProgress } from '@/components/ui/display'
import { AppChip, AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useRouteLoanTab } from '@/modules/collectionRoutes/composables'
import { documentName } from '@/lib/country'

// Créditos de una ruta (la cartera de ahora). Avisa su total para el contador de la pestaña.
const props = defineProps({ routeId: { type: String, required: true } })
const emit = defineEmits(['total'])
const {
  search, filters, rows, columns, stateOptions, frequencyOptions, setState, layout, pagination, setPage, hasMore, loadMore,
  summaryLabel, empty, isLoading, isFetching, filtered, clearFilters,
} = useRouteLoanTab(props, emit)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:-mx-4 sm:px-4 md:mx-0 md:flex-wrap md:px-0">
      <AppChip v-for="option in stateOptions" :key="option.value" :label="option.label" :selected="filters.filter === option.value" @click="setState(option.value)" />
    </div>

    <AppDataView
      v-model:layout="layout"
      :row-to="(row) => row.showTo"
      row-label="Ver el crédito"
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
        <AppInputSearch v-model="search" :placeholder="`Cliente, ${documentName()} o número de crédito`" />
      </template>
      <template #filters>
        <AppSelect v-model="filters.frequency" :options="frequencyOptions" size="sm" placeholder="Toda frecuencia" aria-label="Frecuencia" class="shrink-0" />
      </template>

      <template #cell-client="{ data }">
        <ClientIdentity :name="data.client?.name ?? ''" :photo="data.client?.photo_url" :detail="data.terms" />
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
        <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="item.detail" />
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
        <ClientIdentity :name="item.client?.name ?? ''" :photo="item.client?.photo_url" :detail="`${item.code} · ${item.balanceLabel}`" />
        <AppLoanStatus :status="item.state" />
      </template>
    </AppDataView>
  </div>
</template>
