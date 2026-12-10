<script setup>
import { AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch, AppSelect } from '@/components/ui/inputs'
import { PaymentMethodIdentity, PaymentMethodQr } from '@/modules/paymentMethods/components'
import { usePaymentMethodList } from '@/modules/paymentMethods/composables'

const {
  search, filters, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, headerAction, statusOptions, filtered, clearFilters,
} = usePaymentMethodList()
</script>

<template>
  <AppPageHeader eyebrow="El cliente puede pagar por aquí" title="Medios de pago" description="Las cuentas y los QR que el cobrador le muestra al cliente." :action="headerAction" />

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
      <AppInputSearch v-model="search" placeholder="Buscar por nombre o cuenta" />
    </template>
    <template #filters>
      <AppSelect v-model="filters.active" :options="statusOptions" size="sm" placeholder="Todos los estados" aria-label="Filtrar por estado" class="shrink-0" />
    </template>

    <template #cell-name="{ data }">
      <PaymentMethodIdentity :name="data.name" :logo-url="data.logo_url" :system="data.is_system" :detail="data.detail" />
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="data.editable" :to="data.editTo" size="sm" />
      <AppBadge v-else-if="data.is_system" label="Del sistema" tone="neutral" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <PaymentMethodIdentity :name="item.name" :logo-url="item.logo_url" :system="item.is_system" :detail="item.detail" class="flex-1" />
        <AppButtonIconEdit v-if="item.editable" :to="item.editTo" size="sm" />
      </div>
      <div v-if="item.qr_url" class="mt-3 flex justify-center">
        <PaymentMethodQr :src="item.qr_url" :alt="`QR de ${item.name}`" />
      </div>
      <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span class="text-body-sm text-muted-foreground">{{ item.proofLabel }}</span>
        <span class="flex items-center gap-2">
          <AppBadge v-if="item.is_system" label="Del sistema" tone="neutral" />
          <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
        </span>
      </div>
    </template>

    <template #list="{ item }">
      <PaymentMethodIdentity :name="item.name" :logo-url="item.logo_url" :system="item.is_system" :detail="item.detail" />
      <span class="flex shrink-0 items-center gap-2">
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
        <AppButtonIconEdit v-if="item.editable" :to="item.editTo" size="sm" />
      </span>
    </template>
  </AppDataView>
</template>
