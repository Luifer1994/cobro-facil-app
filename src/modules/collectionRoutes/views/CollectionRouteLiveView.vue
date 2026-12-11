<script setup>
import { AppMap } from '@/components/map'
import { AppButton, AppButtonIcon } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppChip } from '@/components/ui/inputs'
import { ClientIdentity } from '@/modules/clients/components'
import { useRouteLive } from '@/modules/collectionRoutes/composables'

const {
  points, selectedPoint,
  loading, routeChips, setRoute, stops, legend, toggleStatus, clientCard, closeClient, selected, focus, line, totals, rows, offlineAlerts, liveCount, showTrail,
  canTrail, toggleTrail, select,
} = useRouteLive()
</script>

<template>
  <AppPageHeader title="Cobradores en vivo" description="Dónde va cada cobrador y cómo van los clientes de hoy: pagaron, no pagaron y pendientes.">
    <AppBadge :label="`${liveCount} en vivo`" :tone="liveCount ? 'danger' : 'neutral'" dot />
  </AppPageHeader>

  <div class="-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
    <AppChip v-for="chip in routeChips" :key="chip.id ?? 'all'" :label="chip.name" :selected="chip.selected" @click="setRoute(chip.id)" />
  </div>

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <!-- Celular: el mapa y debajo el panel. Escritorio: el mapa grande a la izquierda y el panel a la derecha. -->
  <div v-else class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)] xl:items-start">
    <AppCard padding="none" class="overflow-hidden">
      <div class="h-[58vh] min-h-80 xl:h-[calc(100dvh-13rem)]">
        <AppMap :stops="stops" :points="points" :selected-point="selectedPoint" :selected="selected" :focus="focus" :line="line" :zoom="15" fit class="!rounded-none" @stop-click="select($event.id)" />
      </div>
    </AppCard>

    <div class="flex min-w-0 flex-col gap-4">
      <AppCard title="Clientes de hoy" subtitle="Toca un estado para ver solo esos en el mapa.">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Clientes de hoy en el mapa">
          <button
            v-for="item in legend"
            :key="item.key"
            type="button"
            :aria-pressed="item.selected"
            :class="['inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-caption font-semibold transition', item.selected ? 'bg-foreground text-background' : 'bg-muted text-foreground']"
            @click="toggleStatus(item.key)"
          >
            <i class="size-2.5 rounded-full" :style="{ background: `var(${item.color})` }" />{{ item.label }}
          </button>
        </div>
        <div v-if="clientCard" class="mt-3 rounded-xl bg-muted p-3">
          <div class="flex items-start gap-3">
            <div class="min-w-0 flex-1">
              <b class="block truncate">{{ clientCard.name }}</b>
              <span class="text-caption text-muted-foreground">{{ clientCard.detail }}</span>
            </div>
            <AppBadge :label="clientCard.badge.label" :tone="clientCard.badge.tone" />
            <AppButtonIcon icon="icon-[solar--close-circle-linear]" label="Cerrar" variant="ghost" size="sm" @click="closeClient" />
          </div>
          <AppButton label="Ver el crédito" variant="ghost" size="sm" :to="clientCard.loanTo" class="mt-1" />
        </div>
      </AppCard>

      <AppCard title="En la calle ahora" subtitle="Se mueve apenas cada celular sube su posición.">
        <div v-if="totals" class="mb-3 grid grid-cols-2 gap-2">
          <div class="rounded-xl bg-muted px-3 py-2"><span class="text-caption text-muted-foreground">Cobrado entre los {{ totals.count }}</span><b class="block font-display text-heading-sm tabular-nums">{{ totals.collected }}</b></div>
          <div class="rounded-xl bg-muted px-3 py-2"><span class="text-caption text-muted-foreground">Visitas</span><b class="block font-display text-heading-sm tabular-nums">{{ totals.visits }}</b></div>
        </div>
        <AppEmpty v-if="!rows.length" icon="icon-[solar--map-point-linear]" title="Nadie en la calle" description="Los cobradores aparecen cuando comparten su ubicación en horario de ruta." />
        <ul v-else class="flex flex-col divide-y divide-border">
          <li v-for="row in rows" :key="row.id">
            <button type="button" :class="['flex w-full items-center gap-3 rounded-xl px-1 py-2.5 text-left', row.active && 'bg-primary-soft']" @click="select(row.id)">
              <ClientIdentity :name="row.name" :detail="row.detail" class="min-w-0 flex-1" />
              <span class="flex shrink-0 flex-col items-end">
                <b class="font-display tabular-nums">{{ row.amount }}</b>
                <span class="text-caption text-muted-foreground">{{ row.visits }}</span>
              </span>
            </button>
          </li>
        </ul>
        <AppButton :label="showTrail ? 'Ocultar recorrido' : 'Recorrido del día'" icon="icon-[solar--history-linear]" variant="ghost" :disabled="!canTrail" class="mt-2" @click="toggleTrail" />
      </AppCard>

      <AppAlert v-for="alert in offlineAlerts" :key="alert.id" tone="warning" :title="alert.title">{{ alert.text }}</AppAlert>
    </div>
  </div>
</template>
