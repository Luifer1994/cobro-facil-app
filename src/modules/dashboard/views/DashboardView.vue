<script setup>
import { AppBadge, AppCard, AppListItem, AppPageHeader, AppSection, AppStatCard } from '@/components/ui/display'
import { AppEmpty } from '@/components/ui/feedback'
import { useDashboard } from '@/modules/dashboard/composables'

const { greeting, today, subtitle, stats, shortcuts, roleLabel, isCentral } = useDashboard()
</script>

<template>
  <AppPageHeader :eyebrow="today" :title="greeting" :description="subtitle">
    <AppBadge :label="roleLabel" tone="success" dot />
  </AppPageHeader>

  <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
    <AppStatCard v-for="stat in stats" :key="stat.key" :label="stat.label" :value="stat.value" :icon="stat.icon" :tone="stat.tone" />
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

  <AppCard v-if="isCentral">
    <AppEmpty icon="icon-[solar--shop-2-linear]" title="Crea tu primer negocio" description="Cobro Fácil no tiene registro público todavía. Cada negocio se crea desde la consola y recibe su propia base de datos.">
      <code class="rounded-2xl bg-muted px-4 py-3 text-body-sm">php artisan tenant:create "Mi negocio" admin@correo.com clave</code>
    </AppEmpty>
  </AppCard>
</template>
