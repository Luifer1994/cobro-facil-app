<script setup>
import { AppMap } from '@/components/map'
import { AppButton, AppButtonCollect, AppButtonIcon, AppButtonIconCall, AppButtonIconWhatsApp } from '@/components/ui/buttons'
import { AppLoanStatus, AppSyncButton } from '@/components/ui/cobro'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { icons } from '@/components/ui/icons'
import { MapLayout } from '@/layout/shells'
import { ClientIdentity } from '@/modules/clients/components'
import { usePaymentMap } from '@/modules/payments/composables'

const {
  loading, stops, me, selected, focus, current, list, title, missingNote, empty, backTo, syncButton, syncScreen, select, selectNext, selectPrev, locateMe, locating,
} = usePaymentMap()
</script>

<template>
  <MapLayout>
    <template #map>
      <AppMap v-if="!loading" :stops="stops" :me="me" :selected="selected" :focus="focus" :zoom="16" fit class="!rounded-none" @stop-click="select($event.id)" />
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

    <template #dock-end>
      <AppButtonIcon :icon="locating ? 'icon-[solar--refresh-linear] animate-spin' : icons.locate" label="Mi ubicación" variant="floating" @click="locateMe" />
    </template>

    <AppLoading v-if="loading" variant="list" :rows="2" />

    <AppEmpty v-else-if="!current" icon="icon-[solar--map-point-linear]" :title="empty.title" :description="empty.text" />

    <div v-else class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-caption font-bold text-muted-foreground">{{ current.position }}</span>
        <div class="flex gap-1">
          <AppButtonIcon icon="icon-[solar--alt-arrow-left-linear]" label="Anterior" variant="ghost" size="sm" @click="selectPrev" />
          <AppButtonIcon icon="icon-[solar--alt-arrow-right-linear]" label="Siguiente" variant="ghost" size="sm" @click="selectNext" />
        </div>
      </div>

      <div class="flex items-start gap-3">
        <ClientIdentity :name="current.client.name" :photo="current.client.photo_url" :detail="current.detail" class="min-w-0 flex-1" />
        <div class="flex shrink-0 flex-col items-end gap-1">
          <b class="font-display text-heading-md tabular-nums">{{ current.amountLabel }}</b>
          <AppLoanStatus :status="current.state" />
        </div>
      </div>
      <p class="text-caption text-muted-foreground">{{ current.note }}</p>

      <div class="flex items-center gap-2">
        <AppButtonIconCall v-if="current.client.phone" :phone="current.client.phone" />
        <AppButtonIconWhatsApp v-if="current.client.phone" :phone="current.client.phone" :message="current.whatsappMessage" />
        <AppButton label="Cómo llegar" :icon="icons.navigate" variant="soft" as="a" :href="current.directionsHref" target="_blank" rel="noopener" />
        <AppButtonCollect :to="current.collectTo" class="ml-auto" />
      </div>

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
      </div>
    </div>
  </MapLayout>
</template>
