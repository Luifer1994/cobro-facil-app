<script setup>
import { AppMap } from '@/components/map'
import { AppButton, AppButtonIcon } from '@/components/ui/buttons'
import { AppBadge, AppCard } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppChip } from '@/components/ui/inputs'
import { icons } from '@/components/ui/icons'
import { MapLayout } from '@/layout/shells'
import { ClientIdentity } from '@/modules/clients/components'
import { useRouteLive } from '@/modules/collectionRoutes/composables'

const {
  loading, routeChips, setRoute, stops, selected, focus, line, totals, rows, offlineAlerts, liveCount, showTrail, canTrail, toggleTrail, select, backTo,
} = useRouteLive()
</script>

<template>
  <MapLayout>
    <template #map>
      <AppMap v-if="!loading" :stops="stops" :selected="selected" :focus="focus" :line="line" :zoom="15" fit class="!rounded-none" @stop-click="select($event.id)" />
    </template>

    <template #top>
      <AppButtonIcon :icon="icons.back" label="Volver al inicio" variant="floating" :to="backTo" class="lg:hidden" />
      <div class="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none]">
        <AppChip v-for="chip in routeChips" :key="chip.id ?? 'all'" :label="chip.name" :selected="chip.selected" class="shadow-pop" @click="setRoute(chip.id)" />
      </div>
    </template>

    <AppLoading v-if="loading" variant="list" :rows="3" />

    <div v-else class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <b class="text-heading-sm">En la calle ahora</b>
          <p class="text-caption text-muted-foreground">Se mueve apenas cada celular sube su posición.</p>
        </div>
        <AppBadge :label="`${liveCount} en vivo`" :tone="liveCount ? 'danger' : 'neutral'" dot />
      </div>

      <div v-if="totals" class="grid grid-cols-2 gap-2">
        <AppCard tone="muted" padding="sm"><span class="text-caption text-muted-foreground">Cobrado entre los {{ totals.count }}</span><b class="block font-display text-heading-sm tabular-nums">{{ totals.collected }}</b></AppCard>
        <AppCard tone="muted" padding="sm"><span class="text-caption text-muted-foreground">Visitas</span><b class="block font-display text-heading-sm tabular-nums">{{ totals.visits }}</b></AppCard>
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

      <AppAlert v-for="alert in offlineAlerts" :key="alert.id" tone="warning" :title="alert.title">{{ alert.text }}</AppAlert>

      <AppButton :label="showTrail ? 'Ocultar recorrido' : 'Recorrido del día'" icon="icon-[solar--history-linear]" variant="ghost" :disabled="!canTrail" @click="toggleTrail" />
    </div>
  </MapLayout>
</template>
