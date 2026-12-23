<script setup>
import { AppManeuverBanner, AppMap } from '@/components/map'
import { AppButton, AppButtonCollect, AppButtonIcon, AppButtonIconCall } from '@/components/ui/buttons'
import { AppLoanStatus, AppSyncButton } from '@/components/ui/cobro'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { icons } from '@/components/ui/icons'
import { MapLayout } from '@/layout/shells'
import { ClientIdentity } from '@/modules/clients/components'
import { usePaymentMap } from '@/modules/payments/composables'

const {
  loading, notice, retryRoute, stops, points, listMore, showMore, me, line, trail, arrived, selected, focus, current, list, title, missingNote, empty, finishTo, backTo, syncButton, syncScreen, select, selectNext, selectPrev,
  locateMe, locating, navigation, navPath, toggleNavigation, canNavigate, turn, laterTurns, remainingLabel, arrivedText, turnCollapsed, followNearest, pickedByHand, legend,
} = usePaymentMap()
</script>

<template>
  <MapLayout>
    <template #map>
       <div class="relative size-full">
        <AppMap v-if="!loading" :navigation="navigation" :nav-path="navPath" :stops="stops" :points="points" :cluster="false" :follow-selected="false" :me="me" :line="line" :trail="trail" :arrived="arrived" :selected="selected" :focus="focus" :zoom="16" class="!rounded-none" @stop-click="select($event.id)" />
        <!-- Indicación como Voy Pa Esa: sobre el mapa, debajo de la barra de arriba. -->
        <div class="pointer-events-none absolute inset-x-4 top-[calc(4.25rem+var(--safe-top))] z-10 lg:left-6 lg:top-20">
          <AppManeuverBanner v-model:collapsed="turnCollapsed" :current="turn" :later="laterTurns" :remaining="remainingLabel" :arrived="arrivedText" />
        </div>
      </div>
    </template>

    <template #top>
      <AppButtonIcon :icon="icons.back" label="Volver a Cobrar hoy" variant="floating" :to="backTo" />
      <span class="flex min-w-0 items-center gap-2 truncate rounded-full bg-card px-4 py-2.5 text-body-sm font-bold shadow-pop">
        <span :class="[icons.navigate, 'size-4 shrink-0']" aria-hidden="true" />
        <span class="truncate">{{ title }}</span>
      </span>
      <span class="grow" />
      <AppSyncButton v-bind="syncButton" class="shadow-pop" @sync="syncScreen" />
    </template>

    <template #dock-start>
      <!-- Qué es cada color: los grises son los que ya se visitaron hoy (pagó o no pagó). -->
      <div class="flex items-center gap-2 whitespace-nowrap rounded-full bg-card/95 px-2.5 py-1 text-[10.5px] font-semibold shadow-pop" title="Los grises son los que ya visitaste hoy">
        <span v-for="item in legend" :key="item.key" class="flex items-center gap-1"><i class="size-2 rounded-full" :style="{ background: item.color }" />{{ item.label }}</span>
      </div>
    </template>

    <template #dock-end>
      <!-- Navegar (mapa inclinado que sigue y mira hacia adelante) o ver toda la ruta desde arriba. -->
      <AppButtonIcon v-if="canNavigate" :icon="navigation ? 'icon-[solar--map-linear]' : 'icon-[solar--routing-2-linear]'" :label="navigation ? 'Ver toda la ruta' : 'Navegar'" variant="floating" @click="toggleNavigation" />
      <AppButtonIcon :icon="locating ? 'icon-[solar--refresh-linear] animate-spin' : icons.locate" label="Mi ubicación" variant="floating" @click="locateMe" />
    </template>

    <AppLoading v-if="loading" variant="list" :rows="2" />

    <AppEmpty v-else-if="notice" :icon="notice.icon" :title="notice.title" :description="notice.text">
      <AppButton v-if="notice.actionTo" :label="notice.actionLabel" :to="notice.actionTo" />
      <AppButton v-if="notice.retry" label="Reintentar" variant="outline" icon="icon-[solar--refresh-linear]" @click="retryRoute" />
    </AppEmpty>

    <AppEmpty v-else-if="!current" :icon="empty.done ? 'icon-[solar--cup-star-linear]' : 'icon-[solar--map-point-linear]'" :title="empty.title" :description="empty.text">
      <AppButton v-if="empty.done" label="Ver mi día" :to="finishTo" />
    </AppEmpty>

    <div v-else class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <span :class="['flex min-w-0 items-center gap-1.5 truncate text-caption font-bold', current.arrived ? 'text-success' : 'text-muted-foreground']">
          <span v-if="current.arrived" class="icon-[solar--map-point-wave-linear] size-4 shrink-0 animate-pulse" aria-hidden="true" />
          <span class="truncate">{{ current.position }}</span>
        </span>
        <div class="flex shrink-0 items-center gap-1">
          <!-- Cambió de cliente con las flechas o tocando el mapa: volver a la más cercana. -->
          <button v-if="pickedByHand" type="button" class="flex h-8 items-center gap-1 rounded-full bg-primary-soft px-2.5 text-caption font-bold text-primary-soft-foreground" @click="followNearest">
            <span class="icon-[solar--map-point-search-linear] size-4" aria-hidden="true" />Más cercana
          </button>
          <AppButtonIcon icon="icon-[solar--alt-arrow-left-linear]" label="Anterior" variant="ghost" size="sm" @click="selectPrev" />
          <AppButtonIcon icon="icon-[solar--alt-arrow-right-linear]" label="Siguiente" variant="ghost" size="sm" @click="selectNext" />
        </div>
      </div>

      <div class="flex items-start gap-3">
        <ClientIdentity :name="current.client.name" :photo="current.client.photo_url" :detail="current.detail" class="min-w-0 flex-1" />
        <span class="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-caption font-bold text-accent-foreground tabular-nums">{{ current.number }}</span>
      </div>
      <div class="flex items-end justify-between gap-2">
        <div class="flex min-w-0 flex-col">
          <span class="text-caption text-muted-foreground">{{ current.amountNote }}</span>
          <b class="font-display text-heading-md tabular-nums">{{ current.amountLabel }}</b>
        </div>
        <AppLoanStatus :status="current.state" />
      </div>
      <p v-if="current.note" class="text-caption text-muted-foreground">{{ current.note }}</p>

      <div class="flex items-center gap-2">
        <AppButtonCollect :to="current.collectTo" class="min-w-0 flex-1" />
        <AppButton label="No pagó" variant="ghost" :to="current.noPayTo" />
        <AppButtonIconCall v-if="current.client.phone" :phone="current.client.phone" />
        <AppButtonIcon :icon="icons.navigate" label="Cómo llegar" variant="soft" as="a" :href="current.directionsHref" target="_blank" rel="noopener" />
      </div>
      <p class="text-caption text-muted-foreground">{{ current.remaining }}</p>

      <p v-if="missingNote" class="text-caption text-muted-foreground">{{ missingNote }}</p>

      <div class="hidden flex-col gap-1 border-t border-border pt-3 lg:flex">
        <b class="text-body-sm">Toda la ruta de hoy</b>
        <button
          v-for="item in list"
          :key="item.id"
          type="button"
          :class="['flex items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-muted', item.active && 'bg-primary-soft']"
          @click="select(item.id)"
        >
          <span class="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-caption font-bold tabular-nums">{{ item.number }}</span>
          <span class="flex min-w-0 flex-col">
            <b class="truncate text-body-sm">{{ item.name }}</b>
            <span class="truncate text-caption text-muted-foreground">{{ item.detail }}</span>
          </span>
        </button>
        <AppButton v-if="listMore" :label="listMore" variant="ghost" size="sm" class="self-start" @click="showMore" />
      </div>
    </div>
  </MapLayout>
</template>
