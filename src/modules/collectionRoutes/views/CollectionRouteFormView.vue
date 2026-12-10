<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckboxGroup, AppInput, AppInputMoney, AppSwitch } from '@/components/ui/inputs'
import { CollectionRouteColorPicker } from '@/modules/collectionRoutes/components'
import { useCollectionRouteForm } from '@/modules/collectionRoutes/composables'

const {
  loading, title, description, submitLabel, name, color, dailyGoal, loanLimit, isActive, userIds,
  colorOptions, collectorOptions, error, saving, save, cancel,
} = useCollectionRouteForm()
</script>

<template>
  <AppPageHeader eyebrow="Rutas" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <AppCard title="Ruta" subtitle="Cómo se llama, su color en el mapa y cuánto debe cobrar al día.">
        <div class="flex flex-col gap-4">
          <AppField label="Nombre" name="route-name" required :error="error('name')">
            <AppInput id="route-name" v-model="name" icon="icon-[solar--route-linear]" placeholder="Centro" />
          </AppField>
          <AppField label="Color" name="route-color" required :error="error('color')">
            <CollectionRouteColorPicker v-model="color" :options="colorOptions" />
          </AppField>
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="Meta diaria" name="route-goal" required :error="error('daily_goal')">
              <AppInputMoney id="route-goal" v-model="dailyGoal" />
            </AppField>
            <AppField label="Tope de préstamos" name="route-limit" hint="Total prestado en la calle. Vacío = sin tope." :error="error('loan_limit')">
              <AppInputMoney id="route-limit" v-model="loanLimit" />
            </AppField>
          </div>
          <AppSwitch v-model="isActive" name="route-active" label="Ruta activa" />
        </div>
      </AppCard>

      <AppCard title="Cobradores" subtitle="Quién recorre esta ruta. Un cobrador puede tener varias.">
        <AppField name="route-collectors" :error="error('user_ids')">
          <AppCheckboxGroup v-if="collectorOptions.length" v-model="userIds" :options="collectorOptions" name="route-collectors" />
          <p v-else class="text-body-sm text-muted-foreground">Aún no hay usuarios activos. Créalos en Usuarios y vuelve aquí.</p>
        </AppField>
      </AppCard>
    </div>

    <AppButtonGroup>
      <AppButtonCancel type="button" @click="cancel" />
      <AppButtonSave type="submit" :label="submitLabel" :loading="saving" />
    </AppButtonGroup>
  </form>
</template>
