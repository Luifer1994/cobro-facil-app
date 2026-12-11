<script setup>
import { AppMap } from '@/components/map'
import { AppButton, AppButtonCollect, AppButtonIcon, AppButtonIconCall } from '@/components/ui/buttons'
import { AppLoanStatus, AppSyncButton } from '@/components/ui/cobro'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { icons } from '@/components/ui/icons'
import { MapLayout } from '@/layout/shells'
import { ClientIdentity } from '@/modules/clients/components'
import { usePaymentMap } from '@/modules/payments/composables'

const {
  loading, stops, points, listMore, showMore, me, line, trail, arrived, selected, focus, current, list, title, missingNote, empty, finishTo, backTo, syncButton, syncScreen, select, selectNext, selectPrev,
  locateMe, locating, navigation, navPath, toggleNavigation, canNavigate, turn, thenTurn, followNearest, pickedByHand, legend,
} = usePaymentMap()
</script>

<template>
  <MapLayout>
    <template #map>
       <AppMap v-if="!loading" :navigation="navigation" :nav-path="navPath" :stops="stops" :points="points" :cluster="false" :follow-selected="false" :me="me" :line="line" :trail="trail" :arrived="arrived" :selected="selected" :focus="focus" :zoom="16" class="!rounded-none" @stop-click="select($event.id)" />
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
      <div class="flex max-w-[15rem] flex-wrap gap-x-2.5 gap-y-1 rounded-2xl bg-card/95 px-3 py-2 text-[11px] font-semibold shadow-pop">
        <span v-for="item in legend" :key="item.key" class="flex items-center gap-1"><i class="size-2.5 rounded-full" :style="{ background: item.color }" />{{ item.label }}</span>
      </div>
    </template>

    <template #dock-end>
      <!-- Navegar (mapa inclinado que sigue y mira hacia adelante) o ver toda la ruta desde arriba. -->
      <AppButtonIcon v-if="canNavigate" :icon="navigation ? 'icon-[solar--map-linear]' : 'icon-[solar--routing-2-linear]'" :label="navigation ? 'Ver toda la ruta' : 'Navegar'" variant="floating" @click="toggleNavigation" />
      <AppButtonIcon :icon="locating ? 'icon-[solar--refresh-linear] animate-spin' : icons.locate" label="Mi ubicación" variant="floating" @click="locateMe" />
    </template>

    <AppLoading v-if="loading" variant="list" :rows="2" />

    <AppEmpty v-else-if="!current" :icon="empty.done ? 'icon-[solar--cup-star-linear]' : 'icon-[solar--map-point-linear]'" :title="empty.title" :description="empty.text">
      <AppButton v-if="empty.done" label="Ver mi día" :to="finishTo" />
    </AppEmpty>

    <div v-else class="flex flex-col gap-3">
      <!-- Llegó (a ~50 m de la casa): aviso grande con ondas. -->
      <div v-if="current.arrived" class="flex items-center gap-3 overflow-hidden rounded-2xl bg-success-soft p-3 text-success">
        <span class="relative grid size-11 shrink-0 place-items-center rounded-full bg-success text-white">
          <span class="cf-wave absolute inset-0 rounded-full bg-success" aria-hidden="true" />
          <span class="cf-wave cf-wave--late absolute inset-0 rounded-full bg-success" aria-hidden="true" />
          <span class="icon-[solar--map-point-wave-bold] relative size-6" aria-hidden="true" />
        </span>
        <span class="flex min-w-0 flex-col">
          <b class="truncate text-body-sm">Llegaste donde {{ current.client.name.split(' ')[0] }}</b>
          <span class="text-caption text-foreground/80">Cobra o marca "No pagó".</span>
        </span>
      </div>
      <!-- Indicación de giro (como Voy Pa Esa): la de ahora grande y la siguiente para anticipar. -->
      <div v-else-if="turn" class="flex items-center gap-3 rounded-2xl bg-hero p-3 text-hero-foreground">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15"><span :class="[turn.icon, 'size-8']" aria-hidden="true" /></span>
        <span class="flex min-w-0 flex-col">
          <b class="font-display text-heading-md tabular-nums">{{ turn.distance }}</b>
          <span class="truncate text-body-sm">{{ turn.text }}</span>
          <span v-if="thenTurn" class="flex items-center gap-1 truncate text-caption text-hero-muted">Luego <span :class="[thenTurn.icon, 'size-3.5']" aria-hidden="true" /> {{ thenTurn.text }}</span>
        </span>
      </div>
      <div class="flex items-center justify-between gap-2">
        <span :class="['flex min-w-0 items-center gap-1.5 truncate text-caption font-bold', current.arrived ? 'text-success' : 'text-muted-foreground']">
          <span v-if="current.arrived" class="icon-[solar--map-point-wave-linear] size-4 shrink-0 animate-pulse" aria-hidden="true" />
          <span class="truncate">{{ current.position }}</span>
        </span>
        <div class="flex gap-1">
          <AppButtonIcon icon="icon-[solar--alt-arrow-left-linear]" label="Anterior" variant="ghost" size="sm" @click="selectPrev" />
          <AppButtonIcon icon="icon-[solar--alt-arrow-right-linear]" label="Siguiente" variant="ghost" size="sm" @click="selectNext" />
        </div>
      </div>

      <!-- Elegida a mano: no es la más cercana. -->
      <button v-if="pickedByHand" type="button" class="flex items-center justify-center gap-1.5 rounded-xl bg-warning-soft px-3 py-2 text-caption font-bold text-warning" @click="followNearest">
        <span class="icon-[solar--map-point-search-linear] size-4" aria-hidden="true" />Elegiste esta a mano · Ir a la más cercana
      </button>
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
