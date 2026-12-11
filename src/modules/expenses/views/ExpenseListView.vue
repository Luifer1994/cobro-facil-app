<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppChartHBars } from '@/components/ui/charts'
import { AppDataView } from '@/components/ui/data'
import { AppBadge, AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppAlert } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppDateRangeFilter, AppInput, AppInputMoney, AppSelect, AppSelectButton, AppSwitch, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { useExpenseList } from '@/modules/expenses/composables'

const {
  filters, filtered, clearFilters, loading, isFetching, offline, today, presets, period, categoryOptions, peopleOptions, statusOptions, columns,
  layout, pagination, setPage, hasMore, loadMore, summaryLabel, empty,
  eyebrow, total, totalNote, byCategory, rows, createTo, canManage, categoriesOpen, categoryRows,
  categoryFormOpen, categoryForm, iconOptions, categoryError, newCategory, editCategory, toggleCategory, canSaveCategory, savingCategory, saveCategory, closeCategoryForm,
  voidTarget, voidReason, voiding, voidError, openVoid, closeVoid, submitVoid,
} = useExpenseList()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Gastos" description="Lo que gastan en la ruta: gasolina, comida, recargas…" :action="createTo ? { label: 'Registrar gasto', to: createTo, icon: 'icon-[solar--add-circle-linear]' } : null">
    <AppButton v-if="canManage" label="Categorías" variant="outline" icon="icon-[solar--settings-linear]" collapse @click="categoriesOpen = true" />
  </AppPageHeader>

  <AppAlert v-if="offline" tone="warning" class="mb-4">Sin señal: ves los gastos guardados en el celular (los últimos 60 días).</AppAlert>

  <!-- Resumen: el total del periodo y cuánto va en cada categoría. -->
  <div class="mb-4 grid gap-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
    <AppCard>
      <div class="flex h-full flex-col justify-center gap-1">
        <span class="text-body-sm text-muted-foreground">Total gastado</span>
        <b class="font-display text-display-sm tabular-nums">{{ total }}</b>
        <span class="text-caption text-muted-foreground">{{ totalNote }}</span>
      </div>
    </AppCard>
    <AppCard title="Por categoría">
      <AppChartHBars v-if="byCategory.length" :items="byCategory" />
      <p v-else class="text-body-sm text-muted-foreground">Sin gastos en este periodo.</p>
    </AppCard>
  </div>

  <AppDataView
    v-model:layout="layout"
    :items="rows"
    :columns="columns"
    :pagination="pagination"
    :loading="loading"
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
      <AppDateRangeFilter v-model="period" :today="today" :presets="presets" />
      <AppSelect v-model="filters.expense_category_id" :options="categoryOptions" size="sm" placeholder="Todas las categorías" aria-label="Categoría" class="shrink-0" />
      <AppSelect v-if="peopleOptions.length" v-model="filters.spent_by" :options="peopleOptions" size="sm" placeholder="Todas las personas" aria-label="Persona" class="shrink-0" />
      <AppSelect v-model="filters.status" :options="statusOptions" size="sm" aria-label="Estado" class="shrink-0" />
    </template>

    <template #cell-category="{ data }">
      <AppListItem :title="data.title" :subtitle="data.note" :icon="data.icon" class="min-w-44" />
    </template>
    <template #cell-amount="{ data }">
      <b :class="['font-display tabular-nums', data.voided && 'text-muted-foreground line-through']">{{ data.amount }}</b>
    </template>
    <template #cell-state="{ data }">
      <div class="flex items-center gap-2">
        <AppBadge :label="data.badge.label" :tone="data.badge.tone" :icon="data.badge.icon" />
        <AppButton v-if="data.canVoid" label="Anular" size="sm" variant="danger-ghost" @click="openVoid(data)" />
      </div>
    </template>

    <template #card="{ item }">
      <AppListItem :title="item.title" :subtitle="item.subtitle" :icon="item.icon" />
      <div class="mt-3 flex items-center justify-between gap-2">
        <b :class="['font-display text-heading-md tabular-nums', item.voided && 'text-muted-foreground line-through']">{{ item.amount }}</b>
        <AppBadge :label="item.badge.label" :tone="item.badge.tone" :icon="item.badge.icon" />
      </div>
      <AppButton v-if="item.canVoid" label="Anular" size="sm" variant="danger-ghost" class="mt-2" @click="openVoid(item)" />
    </template>

    <template #list="{ item }">
      <AppListItem :title="item.title" :subtitle="item.subtitle" :icon="item.icon" class="min-w-0 flex-1" />
      <div class="flex shrink-0 flex-col items-end gap-1">
        <b :class="['font-display tabular-nums', item.voided && 'text-muted-foreground line-through']">{{ item.amount }}</b>
        <AppBadge :label="item.badge.label" :tone="item.badge.tone" :icon="item.badge.icon" />
        <AppButton v-if="item.canVoid" label="Anular" size="sm" variant="danger-ghost" @click="openVoid(item)" />
      </div>
    </template>
  </AppDataView>

  <AppModal v-model:visible="categoriesOpen" title="Categorías de gasto" description="El tope es por ruta y por día. Las que piden foto no se guardan sin el recibo.">
    <ul class="flex flex-col divide-y divide-border">
      <li v-for="category in categoryRows" :key="category.id" class="flex items-center gap-3 py-2">
        <AppListItem :title="category.name" :subtitle="category.detail" :icon="category.icon" clickable class="min-w-0 flex-1" @click="editCategory(category)" />
        <AppSwitch :model-value="category.is_active" :label="`Activa: ${category.name}`" hide-label @update:model-value="toggleCategory(category)" />
      </li>
    </ul>
    <AppButton label="Nueva categoría" variant="soft" icon="icon-[solar--add-circle-linear]" block class="mt-3" @click="newCategory" />
  </AppModal>

  <AppModal v-model:visible="categoryFormOpen" :title="categoryForm.id ? 'Editar categoría' : 'Nueva categoría'">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="saveCategory">
      <AppField label="Nombre" name="category-name" required :error="categoryError('name')">
        <AppInput id="category-name" v-model="categoryForm.name" :maxlength="60" placeholder="Ej.: Gasolina" />
      </AppField>
      <AppField label="Ícono" name="category-icon">
        <AppSelectButton v-model="categoryForm.icon" :options="iconOptions" size="sm" />
      </AppField>
      <AppField label="Tope diario por ruta" name="category-cap" hint="Vacío: sin tope." :error="categoryError('daily_cap')">
        <AppInputMoney id="category-cap" v-model="categoryForm.daily_cap" />
      </AppField>
      <AppSwitch v-model="categoryForm.requires_photo" label="Pedir foto del recibo" />
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="closeCategoryForm" />
        <AppButtonSave type="submit" :loading="savingCategory" :disabled="!canSaveCategory" />
      </div>
    </form>
  </AppModal>

  <AppModal :visible="!!voidTarget" title="Anular gasto" description="Queda guardado con el motivo y deja de contar en la caja." tone="danger" @update:visible="(value) => !value && closeVoid()">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="submitVoid">
      <AppField label="Motivo" name="void-reason" required :error="voidError">
        <AppTextarea id="void-reason" v-model="voidReason" :rows="2" :maxlength="255" placeholder="Ej.: se registró dos veces" />
      </AppField>
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="closeVoid" />
        <AppButton type="submit" label="Anular gasto" variant="danger" :loading="voiding" :disabled="voidReason.trim().length < 3" />
      </div>
    </form>
  </AppModal>
</template>
