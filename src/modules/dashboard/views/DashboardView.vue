<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppChartBars, AppChartDonut, AppChartHBars } from '@/components/ui/charts'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppListItem, AppPageHeader, AppSection, AppStatCard } from '@/components/ui/display'
import { AppAlert, AppLoading } from '@/components/ui/feedback'
import { ClientIdentity } from '@/modules/clients/components'
import { useDashboard } from '@/modules/dashboard/composables'
import { CashClosedAlert } from '@/modules/cashSessions/components'
import { AppDateRangeFilter, AppSelect } from '@/components/ui/inputs'

const {
  greeting, today, subtitle, roleLabel, platformStats, shortcuts, collector, syncCard, business,
  todayKey, periodPresets, period, routeId, routeOptions, refreshingBusiness, filtered, resetFilters,
} = useDashboard()
</script>

<template>
  <AppPageHeader :eyebrow="today" :title="greeting" :description="subtitle" :action="business?.newLoanTo ? { label: 'Nuevo crédito', to: business.newLoanTo, icon: 'icon-[solar--add-circle-linear]' } : null">
    <AppBadge :label="roleLabel" tone="success" dot />
  </AppPageHeader>

  <!-- El día del cobrador (sale del celular: funciona sin señal) -->
  <div v-if="collector" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
    <div class="flex min-w-0 flex-col gap-4">
      <CashClosedAlert />
      <AppHeroCard label="Cobrado hoy" :value="collector.hero.value" :goal="collector.hero.goal" :note="collector.hero.note" :split="collector.hero.split">
        <div class="flex gap-2">
          <AppButton label="Ver mi ruta" icon="icon-[solar--map-linear]" variant="accent" :to="collector.mapTo" class="min-w-0 flex-1" />
          <AppButton v-if="collector.expenseTo" label="Gasto" icon="icon-[solar--gas-station-linear]" variant="ghost" :to="collector.expenseTo" class="min-w-0 flex-1 !text-hero-foreground" />
        </div>
      </AppHeroCard>

      <AppCard title="Por cobrar hoy" :subtitle="collector.sortNote">
        <template #actions><AppButton label="Ver todos" variant="ghost" size="sm" :to="collector.allTo" /></template>
        <p v-if="collector.done" class="text-body-sm text-muted-foreground">¡Ruta terminada! Cobraste a todos los de hoy.</p>
        <p v-else-if="!collector.next.length" class="text-body-sm text-muted-foreground">Hoy nadie de la ruta tiene cuota.</p>
        <ul v-else class="flex flex-col divide-y divide-border">
          <li v-for="item in collector.next" :key="item.id">
            <RouterLink :to="item.to" class="flex items-center gap-3 py-2.5">
              <span class="grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-caption font-bold text-accent-foreground tabular-nums">{{ item.number }}</span>
              <ClientIdentity :name="item.name" :photo="item.photo" :detail="item.detail" class="min-w-0 flex-1" />
              <span class="flex shrink-0 flex-col items-end gap-1">
                <b class="font-display tabular-nums">{{ item.amount }}</b>
                <AppBadge :label="item.badge.label" :tone="item.badge.tone" />
              </span>
            </RouterLink>
          </li>
        </ul>
      </AppCard>
    </div>

    <div class="flex min-w-0 flex-col gap-4">
      <AppCard v-if="syncCard">
        <AppListItem :title="syncCard.title" :subtitle="syncCard.text" icon="icon-[solar--cloud-upload-linear]" :icon-tone="syncCard.tone === 'danger' ? 'danger' : 'accent'" :to="syncCard.to" />
      </AppCard>
    </div>
  </div>

  <!-- El negocio (del API, por permisos) -->
  <template v-if="business">
    <!-- Filtros del panel, como en Créditos: sin fecha se ve todo; Hoy, Esta semana, Este mes… o un rango, y la ruta. -->
    <div v-if="!business.offline || business.hero" class="-mx-3 mb-4 flex items-center gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:-mx-4 sm:px-4 md:mx-0 md:flex-wrap md:px-0">
      <AppDateRangeFilter v-model="period" :today="todayKey" :presets="periodPresets" />
      <AppSelect v-if="routeOptions.length > 2" v-model="routeId" :options="routeOptions" size="sm" placeholder="Todas las rutas" aria-label="Ruta" class="shrink-0" />
      <AppButton v-if="filtered" label="Limpiar filtros" variant="ghost" size="sm" icon="icon-[solar--close-circle-linear]" class="shrink-0" @click="resetFilters" />
      <span v-if="refreshingBusiness" class="icon-[solar--refresh-linear] size-4 shrink-0 animate-spin text-muted-foreground" aria-label="Actualizando" />
    </div>
    <AppAlert v-if="business.offline && !business.hero" tone="warning" title="Sin conexión">Las cifras del negocio se ven con señal. Tu ruta, cobros y gastos siguen funcionando.</AppAlert>
    <AppLoading v-else-if="business.loading" variant="cards" :rows="3" />

    <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div class="flex min-w-0 flex-col gap-4">
        <AppHeroCard v-if="business.hero && !collector" :label="business.heroLabel" :value="business.hero.value" :goal="business.hero.goal" :note="business.hero.note" :split="business.hero.split" />

        <section v-if="business.periodKpis.length" class="flex flex-col gap-2">
          <h2 class="text-caption font-semibold uppercase tracking-wide text-muted-foreground">{{ business.periodHeading }}</h2>
          <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
            <AppStatCard v-for="kpi in business.periodKpis" :key="kpi.key" :label="kpi.label" :value="kpi.value" :icon="kpi.icon" :trend="kpi.trend">
              <span class="text-caption text-muted-foreground">{{ kpi.note }}</span>
            </AppStatCard>
          </div>
        </section>

        <section v-if="business.nowKpis.length" class="flex flex-col gap-2">
          <h2 class="text-caption font-semibold uppercase tracking-wide text-muted-foreground">Cartera ahora · no cambia con la fecha</h2>
          <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
            <AppStatCard v-for="kpi in business.nowKpis" :key="kpi.key" :label="kpi.label" :value="kpi.value" :icon="kpi.icon">
              <span class="text-caption text-muted-foreground">{{ kpi.note }}</span>
            </AppStatCard>
          </div>
        </section>

        <AppCard v-if="business.daily.length" :title="business.dailyTitle" :subtitle="business.dailySubtitle">
          <AppChartBars :items="business.daily" :height="220" />
        </AppCard>

        <div class="grid gap-4 md:grid-cols-2">
          <AppCard v-if="business.portfolioChart" title="Cartera por estado">
            <AppChartDonut :items="business.portfolioChart" :total="business.portfolioTotal" caption="en la calle" />
          </AppCard>
          <AppCard v-if="business.routes.length" :title="business.routesTitle">
            <AppChartHBars :items="business.routes" />
          </AppCard>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <AppCard v-if="business.collectors.length" :title="business.collectorsTitle" :subtitle="business.collectorsSubtitle">
          <template #actions>
            <AppBadge :label="`${business.liveCount} en vivo`" :tone="business.liveCount ? 'danger' : 'neutral'" dot />
            <AppButton v-if="business.liveTo" label="Ver en vivo" size="sm" variant="ghost" :to="business.liveTo" />
          </template>
          <ul class="flex flex-col divide-y divide-border">
            <li v-for="collector in business.collectors" :key="collector.id" class="flex items-center gap-3 py-2.5">
              <ClientIdentity :name="collector.name" :detail="collector.detail" class="min-w-0 flex-1" />
              <span class="flex shrink-0 flex-col items-end">
                <b class="font-display tabular-nums">{{ collector.amount }}</b>
                <span class="text-caption text-muted-foreground">{{ collector.visits }}</span>
              </span>
            </li>
          </ul>
        </AppCard>

        <AppCard v-if="business.alerts.length" title="Para revisar">
          <template #actions><AppBadge :label="String(business.alerts.length)" tone="danger" /></template>
          <div class="flex flex-col gap-2">
            <AppAlert v-for="alert in business.alerts" :key="alert.key" :tone="alert.tone === 'accent' ? 'accent' : alert.tone" :title="alert.title">
              {{ alert.text }}
              <RouterLink v-if="alert.to" :to="alert.to" class="ml-1 font-semibold underline">Ver</RouterLink>
            </AppAlert>
          </div>
        </AppCard>
      </div>
    </div>
  </template>

  <!-- Plataforma, o los módulos de quien ni cobra ni ve las cifras -->
  <template v-if="platformStats.length || shortcuts.length">
    <div v-if="platformStats.length" class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <AppStatCard v-for="stat in platformStats" :key="stat.key" :label="stat.label" :value="stat.value" :icon="stat.icon" :tone="stat.tone" />
    </div>
    <AppSection v-if="shortcuts.length" title="Accesos rápidos" description="Lo que más se hace al arrancar.">
      <AppCard padding="sm">
        <ul class="flex flex-col divide-y divide-border">
          <li v-for="item in shortcuts" :key="item.key">
            <AppListItem :to="item.to" :title="item.title" :subtitle="item.subtitle" :icon="item.icon" icon-tone="accent" />
          </li>
        </ul>
      </AppCard>
    </AppSection>
  </template>
</template>
