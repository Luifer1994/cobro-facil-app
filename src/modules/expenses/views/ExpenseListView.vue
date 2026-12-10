<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppListItem, AppPageHeader, AppStatCard } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInput, AppInputMoney, AppSelectButton, AppSwitch, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { useExpenseList } from '@/modules/expenses/composables'

const {
  loading, ranges, range, eyebrow, kpis, rows, emptyText, createTo, canManage, categoriesOpen, categoryRows,
  categoryFormOpen, categoryForm, iconOptions, categoryError, newCategory, editCategory, toggleCategory, canSaveCategory, savingCategory, saveCategory, closeCategoryForm,
  voidTarget, voidReason, voiding, voidError, openVoid, closeVoid, submitVoid,
} = useExpenseList()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Gastos" :action="createTo ? { label: 'Registrar gasto', to: createTo, icon: 'icon-[solar--add-circle-linear]' } : null">
    <AppButton v-if="canManage" label="Categorías" variant="outline" icon="icon-[solar--settings-linear]" collapse @click="categoriesOpen = true" />
  </AppPageHeader>

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <div v-else class="flex flex-col gap-4">
    <div v-if="kpis.length" class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <AppStatCard v-for="kpi in kpis" :key="kpi.id" :label="kpi.label" :value="kpi.value" :icon="kpi.icon" :trend-text="kpi.note" />
    </div>

    <AppCard title="Gastos">
      <template #actions><AppSelectButton v-model="range" :options="ranges" size="sm" class="w-56" /></template>
      <AppEmpty v-if="!rows.length" icon="icon-[solar--gas-station-linear]" title="Sin gastos" :description="emptyText" />
      <ul v-else class="flex flex-col divide-y divide-border">
        <li v-for="row in rows" :key="row.id">
          <AppListItem :title="row.title" :subtitle="row.subtitle" :icon="row.icon">
            <template #trail>
              <div class="flex flex-col items-end gap-1">
                <b :class="['font-display tabular-nums', row.voided && 'text-muted-foreground line-through']">{{ row.amount }}</b>
                <AppBadge v-if="row.sync" :label="row.sync.label" :tone="row.sync.tone" :icon="row.sync.icon" />
                <AppBadge v-else-if="row.voided" label="Anulado" tone="danger" />
                <AppBadge v-else :label="row.evidence" />
                <AppButton v-if="row.canVoid" label="Anular" size="sm" variant="danger-ghost" @click="openVoid(row)" />
              </div>
            </template>
          </AppListItem>
        </li>
      </ul>
    </AppCard>
  </div>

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
