<script setup>
import { AppButtonCancel, AppButtonGroup, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppCheckboxGroup, AppInput, AppInputMoney, AppSwitch } from '@/components/ui/inputs'
import { CollectionRouteColorPicker } from '@/modules/collectionRoutes/components'
import { useCollectionRouteForm } from '@/modules/collectionRoutes/composables'

const {
  loading, title, description, submitLabel, name, color, maxLoanAmount, maxPortfolio, isActive, userIds,
  colorOptions, collectorOptions, error, saving, save, cancel,
} = useCollectionRouteForm()
</script>

<template>
  <AppPageHeader eyebrow="Rutas" :title="title" :description="description" />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <div class="grid gap-4 xl:grid-cols-2">
      <div class="flex flex-col gap-4">
        <AppCard title="Ruta" subtitle="Cómo se llama y su color en el mapa.">
          <div class="flex flex-col gap-4">
            <AppField label="Nombre" name="route-name" required :error="error('name')">
              <AppInput id="route-name" v-model="name" icon="icon-[solar--route-linear]" placeholder="Centro" />
            </AppField>
            <AppField label="Color" name="route-color" required :error="error('color')">
              <CollectionRouteColorPicker v-model="color" :options="colorOptions" />
            </AppField>
            <AppSwitch v-model="isActive" name="route-active" label="Ruta activa" />
          </div>
        </AppCard>

        <AppCard title="Topes para prestar" subtitle="Opcionales. Si los dejas vacíos, en esta ruta se presta sin límite.">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppField label="Tope por crédito" name="route-max-loan" hint="Ningún crédito de la ruta puede pasar de este valor." :error="error('max_loan_amount')">
              <AppInputMoney id="route-max-loan" v-model="maxLoanAmount" placeholder="Sin tope" />
            </AppField>
            <AppField label="Tope de dinero en la calle" name="route-max-portfolio" hint="Lo que falta por cobrar en la ruta. Al llegar aquí no se hacen más préstamos." :error="error('max_portfolio')">
              <AppInputMoney id="route-max-portfolio" v-model="maxPortfolio" placeholder="Sin tope" />
            </AppField>
          </div>
        </AppCard>
      </div>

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
