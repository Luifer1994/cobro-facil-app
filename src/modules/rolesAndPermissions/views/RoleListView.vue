<script setup>
import { AppButtonAdd, AppButtonIconEdit } from '@/components/ui/buttons'
import { AppBadge, AppPageHeader } from '@/components/ui/display'
import { AppDataView } from '@/components/ui/data'
import { useRoleList } from '@/modules/rolesAndPermissions/composables'

const { rows, columns, layout, pagination, setPage, hasMore, loadMore, summary, isLoading, isFetching, canCreate, canUpdate, createTo } = useRoleList()
</script>

<template>
  <AppPageHeader eyebrow="Ajustes" title="Roles" :description="`Cada rol agrupa los permisos que recibe un usuario · ${summary}`">
    <AppButtonAdd v-if="canCreate" :to="createTo" label="Nuevo rol" />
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
    empty-title="Aún no hay roles"
    empty-description="Crea un rol para empezar a repartir permisos."
    @page-change="setPage"
    @load-more="loadMore"
  >
    <template #cell-name="{ data }">
      <span class="flex items-center gap-3">
        <span class="grid size-8 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><span class="icon-[solar--shield-check-linear] size-4" aria-hidden="true" /></span>
        <b class="font-semibold">{{ data.name }}</b>
      </span>
    </template>
    <template #cell-permissionsLabel="{ data }">
      <AppBadge :label="data.permissionsLabel" tone="neutral" />
    </template>
    <template #cell-actions="{ data }">
      <AppButtonIconEdit v-if="canUpdate" :to="data.editTo" size="sm" />
    </template>

    <template #card="{ item }">
      <div class="flex items-center gap-3">
        <span class="grid size-10 place-items-center rounded-full bg-primary-soft text-primary-soft-foreground"><span class="icon-[solar--shield-check-linear] size-5" aria-hidden="true" /></span>
        <span class="min-w-0 flex-1">
          <b class="block truncate text-body font-semibold">{{ item.name }}</b>
          <span class="block text-caption text-muted-foreground">{{ item.permissionsLabel }}</span>
        </span>
        <AppButtonIconEdit v-if="canUpdate" :to="item.editTo" size="sm" />
      </div>
    </template>
  </AppDataView>
</template>
