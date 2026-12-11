<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppDonut, AppHeroCard, AppLineChart } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppListItem, AppPageHeader, AppProgress, AppSection, AppStatCard } from '@/components/ui/display'
import { AppAlert, AppLoading } from '@/components/ui/feedback'
import { ClientIdentity } from '@/modules/clients/components'
import { useDashboard } from '@/modules/dashboard/composables'

const { greeting, today, subtitle, roleLabel, platformStats, shortcuts, collector, syncCard, business } = useDashboard()
</script>

<template>
  <AppPageHeader :eyebrow="today" :title="greeting" :description="subtitle" :action="business?.newLoanTo ? { label: 'Nuevo crédito', to: business.newLoanTo, icon: 'icon-[solar--add-circle-linear]' } : null">
    <AppBadge :label="roleLabel" tone="success" dot />
  </AppPageHeader>

  <!-- El día del cobrador (sale del celular: funciona sin señal) -->
  <div v-if="collector" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
    <div class="flex min-w-0 flex-col gap-4">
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
    <AppAlert v-if="business.offline && !business.hero" tone="warning" title="Sin conexión">Las cifras del negocio se ven con señal. Tu ruta, cobros y gastos siguen funcionando.</AppAlert>
    <AppLoading v-else-if="business.loading" variant="cards" :rows="3" />

    <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div class="flex min-w-0 flex-col gap-4">
        <AppHeroCard v-if="business.hero && !collector" label="Recaudado hoy" :value="business.hero.value" :goal="business.hero.goal" :note="business.hero.note" :split="business.hero.split" />

        <div v-if="business.kpis.length" class="grid grid-cols-2 gap-3">
          <AppStatCard v-for="kpi in business.kpis" :key="kpi.key" :label="kpi.label" :value="kpi.value" :icon="kpi.icon" :trend="kpi.trend" :trend-text="kpi.note" />
        </div>

        <AppCard v-if="business.daily.length" title="Recaudo diario" subtitle="Últimos 15 días · el último es hoy, en curso">
          <AppLineChart :data="business.daily" :height="180" :format="(value) => (value >= 1e6 ? `${(value / 1e6).toFixed(1).replace('.', ',')} M` : `${Math.round(value / 1e3)} mil`)" />
        </AppCard>

        <div class="grid gap-4 md:grid-cols-2">
          <AppCard v-if="business.portfolioChart" title="Cartera por estado">
            <AppDonut :data="business.portfolioChart" :center-value="business.portfolioTotal" center-label="en la calle" />
          </AppCard>
          <AppCard v-if="business.routes.length" title="Recaudo por ruta">
            <ul class="flex flex-col gap-3">
              <li v-for="route in business.routes" :key="route.id" class="flex flex-col gap-1.5">
                <div class="flex items-baseline justify-between gap-2 text-body-sm">
                  <b class="truncate">{{ route.name }}</b>
                  <span class="shrink-0 tabular-nums"><b>{{ route.label }}</b> <span class="text-muted-foreground">{{ route.goalLabel }}</span></span>
                </div>
                <AppProgress :value="route.percent" :label="`${route.name}: ${route.percent} %`" class="!h-2" />
              </li>
            </ul>
          </AppCard>
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <AppCard v-if="business.collectors.length" title="Cobradores ahora">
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

  <!-- Plataforma -->
  <template v-if="platformStats.length || shortcuts.length">
    <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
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
