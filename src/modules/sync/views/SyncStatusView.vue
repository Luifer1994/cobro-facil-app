<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppListItem, AppPageHeader, AppTimeline } from '@/components/ui/display'
import { AppAlert, AppLoading } from '@/components/ui/feedback'
import { AppSwitch } from '@/components/ui/inputs'
import { useSyncCenter } from '@/modules/sync/composables'

const {
  loading, pending, review, steps, simulated, statusCard, pendingBadge, syncing, canSync, syncNow, footer, canDiscard, retry, discard,
} = useSyncCenter()
</script>

<template>
  <AppPageHeader title="Sincronización" description="Si te quedas sin señal sigues cobrando y prestando. Todo queda guardado en el celular y sube solo cuando vuelve." />

  <!-- Celular: una columna. Escritorio: el estado y la cola a la izquierda, cómo funciona a la derecha. -->
  <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start">
  <div class="flex min-w-0 flex-col gap-4">
    <AppCard tone="muted">
      <div class="flex items-center gap-3">
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-card"><span class="icon-[solar--cloud-x-linear] size-6" aria-hidden="true" /></span>
        <div class="min-w-0 flex-1">
          <p class="font-semibold">Simular que no hay señal</p>
          <p class="text-body-sm text-muted-foreground">Para probar el modo sin internet.</p>
        </div>
        <AppSwitch v-model="simulated" label="Simular sin señal" hide-label />
      </div>
    </AppCard>

    <AppAlert :tone="statusCard.tone" :title="statusCard.title">{{ statusCard.text }}</AppAlert>

    <AppLoading v-if="loading" variant="list" :rows="3" />

    <AppCard v-else title="Esperando señal">
      <template #actions><AppBadge v-if="pendingBadge" :label="pendingBadge" tone="warning" /></template>
      <ul v-if="pending.length" class="flex flex-col divide-y divide-border">
        <li v-for="row in pending" :key="row.id">
          <AppListItem :title="row.title" :subtitle="row.subtitle" :icon="row.icon" icon-tone="accent">
            <template #trail><AppBadge label="En cola" icon="icon-[solar--clock-circle-linear]" /></template>
          </AppListItem>
        </li>
      </ul>
      <p v-else class="text-body-sm text-muted-foreground">No hay nada por subir: el celular está al día.</p>
      <template #footer>
        <AppButton label="Intentar ahora" icon="icon-[solar--refresh-linear]" block :loading="syncing" :disabled="!canSync" @click="syncNow()" />
      </template>
    </AppCard>

    <AppCard v-if="review.length" title="Para revisar">
      <template #actions><AppBadge :label="String(review.length)" tone="danger" /></template>
      <p class="mb-2 text-body-sm text-muted-foreground">El servidor no los aceptó. Corrige lo que dice el motivo y reintenta.</p>
      <ul class="flex flex-col divide-y divide-border">
        <li v-for="row in review" :key="row.id" class="flex flex-col gap-2 py-2">
          <AppListItem :title="row.title" :subtitle="row.subtitle" :icon="row.icon" icon-tone="danger" />
          <p class="text-body-sm text-danger">{{ row.blocked ? 'Espera a que se resuelva el registro del que depende.' : row.error }}</p>
          <div class="flex gap-2">
            <AppButton v-if="!row.blocked" label="Reintentar" size="sm" variant="outline" icon="icon-[solar--refresh-linear]" @click="retry(row)" />
            <AppButton v-if="canDiscard" label="Descartar" size="sm" variant="ghost" icon="icon-[solar--trash-bin-minimalistic-linear]" @click="discard(row)" />
          </div>
        </li>
      </ul>
    </AppCard>

  </div>

  <div class="flex min-w-0 flex-col gap-4 lg:sticky lg:top-20">
    <AppCard title="Así funciona">
      <AppTimeline :items="steps" />
    </AppCard>
    <p class="text-center text-caption text-muted-foreground">{{ footer }}</p>
  </div>
  </div>
</template>
