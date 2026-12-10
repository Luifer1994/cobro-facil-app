<script setup>
import { AppButtonAdd, AppButtonIconEdit } from '@/components/ui/buttons'
import { AppAvatar, AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { AppInputSearch } from '@/components/ui/inputs'
import { useTenantList } from '@/modules/tenants/composables'

const {
  search, rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, empty,
  isLoading, isFetching, canCreate, canUpdate, createTo,
} = useTenantList()
</script>

<template>
  <AppPageHeader eyebrow="Plataforma" title="Negocios" :description="`Cada negocio tiene su propia base de datos · ${summary}`">
    <AppButtonAdd v-if="canCreate" :to="createTo" label="Registrar negocio" />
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
    :empty-title="empty.title"
    :empty-description="empty.text"
    @page-change="setPage"
    @load-more="loadMore"
  >
    <template #toolbar>
      <AppInputSearch v-model="search" placeholder="Buscar negocio" class="w-full sm:max-w-sm" />
    </template>

    <template #cell-name="{ data }">
      <span class="flex min-w-0 items-center gap-3">
        <AppAvatar :name="data.name" size="sm" />
        <span class="min-w-0">
          <b class="block truncate font-semibold">{{ data.name }}</b>
          <span class="block truncate text-caption text-muted-foreground">{{ data.slug }}</span>
        </span>
      </span>
    </template>
    <template #cell-status="{ data }">
      <AppBadge :label="data.status.label" :tone="data.status.tone" dot />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <AppAvatar :name="item.name" />
        <span class="min-w-0 flex-1">
          <b class="block truncate text-body font-semibold">{{ item.name }}</b>
          <span class="block truncate text-caption text-muted-foreground">{{ item.slug }}</span>
        </span>
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
      <div class="mt-4 flex items-center justify-between gap-3">
        <span class="text-body-sm text-muted-foreground">{{ item.createdLabel }}</span>
        <AppBadge :label="item.status.label" :tone="item.status.tone" dot />
      </div>
    </template>
  </AppDataView>
</template>
