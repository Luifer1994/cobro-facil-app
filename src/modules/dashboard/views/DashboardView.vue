<script setup>
import { AppActionTile, AppCard, AppEmpty, AppPageHeader, AppStatCard } from '@/components/ui'
import { useDashboard } from '@/modules/dashboard/composables'

const { greeting, today, subtitle, stats, shortcuts, isCentral } = useDashboard()
</script>

<template>
  <div class="page-stack">
    <AppPageHeader :eyebrow="today" :title="greeting" :description="subtitle" />

    <section class="page-grid">
      <AppStatCard v-for="stat in stats" :key="stat.key" :label="stat.label" :value="stat.value" :hint="stat.hint" :icon="stat.icon" :loading="stat.loading" />
    </section>

    <section v-if="shortcuts.length" class="dash-section">
      <h2>Accesos rápidos</h2>
      <div class="page-grid">
        <AppActionTile v-for="item in shortcuts" :key="item.key" :to="item.to" :icon="item.icon" :title="item.title" :description="item.description" />
      </div>
    </section>

    <AppCard v-if="isCentral">
      <AppEmpty tone="brand" icon="pi pi-building" title="Crea tu primer negocio" description="Cobro Fácil no tiene registro público. Cada negocio se crea desde la consola y recibe su propia base de datos.">
        <code class="dash-command">php artisan tenant:create "Mi negocio" admin@correo.com clave</code>
      </AppEmpty>
    </AppCard>
  </div>
</template>

<style scoped>
.dash-section { display: grid; gap: 0.85rem; }
.dash-section h2 { font-size: 1rem; }
.dash-command { display: inline-block; padding: 0.6rem 0.85rem; border: 1px solid var(--line); border-radius: var(--r-sm); background: var(--surface-2); color: var(--ink); }
</style>
