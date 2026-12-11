<script setup>
import { AppMap } from '@/components/map'
import { AppButton, AppButtonIcon, AppButtonIconEdit } from '@/components/ui/buttons'
import { AppChartBars, AppChartDonut } from '@/components/ui/charts'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppAvatar, AppBadge, AppCard, AppPageHeader, AppProgress, AppStatCard } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppDateRangeFilter } from '@/components/ui/inputs'
import { AppTabs } from '@/components/ui/tabs'
import { CollectionRouteExpenseTab, CollectionRouteLoanTab, CollectionRoutePaymentTab } from '@/modules/collectionRoutes/components'
import { useCollectionRouteDetail } from '@/modules/collectionRoutes/composables'

const {
  loading, notFound, info, worksIn, canUpdate, editTo, liveTo,
  todayKey, presets, period, clearPeriod, figures,
  seesMap, points, selectedPoint, legend, toggleStatus, selectStop, stopCard, closeStop, noStops, assigned,
  tabs, tab, setCount, routeId,
} = useCollectionRouteDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos esta ruta" description="Puede que la hayan quitado. Vuelve al listado de rutas." />

  <template v-else-if="info">
    <AppPageHeader eyebrow="Rutas" :title="info.name" :description="info.description">
      <AppButtonIconEdit v-if="canUpdate" :to="editTo" />
    </AppPageHeader>

    <!-- El periodo (cambia las cifras del periodo, el recaudo, los cobros y los gastos; la cartera es siempre la de ahora),
         y el estado y los topes de la ruta. -->
    <div class="-mx-3 mb-4 flex items-center gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:-mx-4 sm:px-4 md:mx-0 md:flex-wrap md:px-0">
      <template v-if="worksIn">
        <AppDateRangeFilter v-model="period" :today="todayKey" :presets="presets" />
        <AppButton v-if="period" label="Ver todo" variant="ghost" size="sm" icon="icon-[solar--close-circle-linear]" class="shrink-0" @click="clearPeriod" />
        <span class="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />
      </template>
      <span :class="['size-3 shrink-0 rounded-full', info.dot]" aria-hidden="true" />
      <AppBadge :label="info.status.label" :tone="info.status.tone" dot class="shrink-0" />
      <span v-for="cap in info.caps" :key="cap.label" class="shrink-0 whitespace-nowrap rounded-full bg-muted px-3 py-1 text-caption">
        {{ cap.label }} <b class="tabular-nums">{{ cap.value }}</b>
      </span>
    </div>

    <AppAlert v-if="!worksIn" tone="warning" title="Sin cifras de esta ruta">
      {{ info.is_active ? 'No la tienes asignada: pide que te agreguen para ver sus cifras, su mapa y sus listados.' : 'La ruta está inactiva. Actívala desde Editar para volver a ver sus cifras y listados.' }}
    </AppAlert>

    <template v-else>
      <div class="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <div class="flex min-w-0 flex-col gap-4">
          <AppLoading v-if="figures?.loading" variant="cards" :rows="2" />
          <template v-else-if="figures">
            <AppHeroCard v-if="figures.hero" :label="figures.hero.label" :value="figures.hero.value" :goal="figures.hero.goal" :note="figures.hero.note" :split="figures.hero.split" />

            <section v-if="figures.periodKpis.length" class="flex flex-col gap-2">
              <h2 class="text-caption font-semibold uppercase tracking-wide text-muted-foreground">{{ figures.periodHeading }}</h2>
              <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1">
                <AppStatCard v-for="kpi in figures.periodKpis" :key="kpi.key" :label="kpi.label" :value="kpi.value" :icon="kpi.icon" :trend="kpi.trend">
                  <span class="text-caption text-muted-foreground">{{ kpi.note }}</span>
                </AppStatCard>
              </div>
            </section>

            <section v-if="figures.nowKpis.length" class="flex flex-col gap-2">
              <h2 class="text-caption font-semibold uppercase tracking-wide text-muted-foreground">Cartera ahora</h2>
              <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1">
                <AppStatCard v-for="kpi in figures.nowKpis" :key="kpi.key" :label="kpi.label" :value="kpi.value" :icon="kpi.icon">
                  <span class="text-caption text-muted-foreground">{{ kpi.note }}</span>
                  <AppProgress v-if="kpi.progress !== null && kpi.progress !== undefined" :value="kpi.progress" :label="kpi.note" class="mt-1 h-1.5" />
                </AppStatCard>
              </div>
            </section>

            <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
              <AppCard v-if="figures.daily.length" :title="figures.dailyTitle" :subtitle="figures.dailySubtitle">
                <AppChartBars :items="figures.daily" :height="200" />
              </AppCard>
              <AppCard v-if="figures.portfolioChart" title="Cartera por estado" subtitle="Ahora mismo">
                <AppChartDonut :items="figures.portfolioChart" :total="figures.portfolioTotal" caption="en la calle" />
              </AppCard>
            </div>
          </template>
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <!-- Los clientes de hoy en el mapa: toca un estado para filtrar y un punto para ver quién es. -->
          <AppCard v-if="seesMap" padding="none" class="overflow-hidden">
            <div class="flex flex-col gap-2 p-4 pb-3">
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-heading-sm">Clientes de hoy</h2>
                <AppButton v-if="liveTo" label="En vivo" icon="icon-[solar--map-point-wave-linear]" variant="ghost" size="sm" :to="liveTo" />
              </div>
              <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar los clientes de hoy por estado">
                <button
                  v-for="item in legend"
                  :key="item.key"
                  type="button"
                  :aria-pressed="item.selected"
                  :class="['inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold transition', item.selected ? 'bg-foreground text-background' : 'bg-muted text-foreground']"
                  @click="toggleStatus(item.key)"
                >
                  <i class="size-2 rounded-full" :style="{ background: `var(${item.color})` }" />{{ item.label }}
                </button>
              </div>
            </div>
            <div class="relative h-72 xl:h-80">
              <AppMap :points="points" :selected-point="selectedPoint" :zoom="14" fit class="!rounded-none" @stop-click="selectStop($event.id)" />
              <p v-if="noStops" class="absolute inset-x-3 bottom-3 rounded-lg bg-card/95 px-3 py-2 text-caption text-muted-foreground shadow-card">Hoy no hay clientes con casa marcada en esta ruta.</p>
            </div>
            <div v-if="stopCard" class="m-3 rounded-xl bg-muted p-3">
              <div class="flex items-start gap-3">
                <div class="min-w-0 flex-1">
                  <b class="block truncate">{{ stopCard.name }}</b>
                  <span class="text-caption text-muted-foreground">{{ stopCard.detail }}</span>
                </div>
                <AppBadge :label="stopCard.badge.label" :tone="stopCard.badge.tone" />
                <AppButtonIcon icon="icon-[solar--close-circle-linear]" label="Cerrar" variant="ghost" size="sm" @click="closeStop" />
              </div>
              <AppButton v-if="stopCard.loanTo" label="Ver el crédito" variant="ghost" size="sm" :to="stopCard.loanTo" class="mt-1" />
            </div>
          </AppCard>

          <!-- Quién la cobra: con las cifras, lo cobrado en el periodo y la última señal. -->
          <AppCard title="Cobradores" :subtitle="figures?.collectors?.length ? figures.collectorsSubtitle : 'Con acceso a esta ruta'">
            <ul v-if="figures?.collectors?.length" class="flex flex-col divide-y divide-border">
              <li v-for="collector in figures.collectors" :key="collector.id" class="flex items-center gap-3 py-2.5">
                <AppAvatar :name="collector.name" size="sm" />
                <span class="flex min-w-0 flex-1 flex-col">
                  <b class="truncate text-body-sm">{{ collector.name }}</b>
                  <span class="truncate text-caption text-muted-foreground">{{ collector.detail }}</span>
                </span>
                <span class="flex shrink-0 flex-col items-end">
                  <b class="tabular-nums text-body-sm">{{ collector.amount }}</b>
                  <span class="text-caption text-muted-foreground">{{ collector.visits }}</span>
                </span>
              </li>
            </ul>
            <ul v-else-if="assigned.length" class="flex flex-col divide-y divide-border">
              <li v-for="user in assigned" :key="user.id" class="flex items-center gap-3 py-2.5">
                <AppAvatar :name="user.name" size="sm" />
                <b class="truncate text-body-sm">{{ user.name }}</b>
              </li>
            </ul>
            <p v-else class="text-body-sm text-muted-foreground">Nadie la tiene asignada. {{ canUpdate ? 'Agrégalos desde Editar.' : '' }}</p>
          </AppCard>

          <AppCard v-if="figures?.alerts?.length" title="Para revisar">
            <template #actions><AppBadge :label="String(figures.alerts.length)" tone="danger" /></template>
            <div class="flex flex-col gap-2">
              <AppAlert v-for="alert in figures.alerts" :key="alert.key" :tone="alert.tone === 'accent' ? 'accent' : alert.tone" :title="alert.title">
                {{ alert.text }}
              </AppAlert>
            </div>
          </AppCard>
        </div>
      </div>

      <!-- Los listados de la ruta: cada fila abre su detalle. -->
      <section v-if="tabs.length" class="mt-6 flex flex-col gap-3">
        <AppTabs v-model="tab" :tabs="tabs" />
        <CollectionRouteLoanTab v-if="tabs.some((item) => item.value === 'loans')" v-show="tab === 'loans'" :route-id="routeId" @total="setCount('loans', $event)" />
        <CollectionRoutePaymentTab v-if="tabs.some((item) => item.value === 'payments')" v-show="tab === 'payments'" :route-id="routeId" :period="period" @total="setCount('payments', $event)" />
        <CollectionRouteExpenseTab v-if="tabs.some((item) => item.value === 'expenses')" v-show="tab === 'expenses'" :route-id="routeId" :period="period" @total="setCount('expenses', $event)" />
      </section>
    </template>
  </template>
</template>
