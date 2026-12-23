<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppInfiniteScroll } from '@/components/ui/data'
import { AppInputSearch } from '@/components/ui/inputs'
import { AppTabs } from '@/components/ui/tabs'
import { CashClosedAlert } from '@/modules/cashSessions/components'
import { ClientIdentity } from '@/modules/clients/components'
import { PaymentDayItem } from '@/modules/payments/components'
import { usePaymentDay } from '@/modules/payments/composables'

const {
  loading, notice, retry, dateLabel, hero, noPayLabel, sortLabel, tabs, tab, search, pending, pendingTotal, hasMorePending, showMorePending, mapAction, done, emptyPending, headerAction, listAction,
} = usePaymentDay()
</script>

<template>
  <AppPageHeader :eyebrow="dateLabel" title="Cobrar hoy" description="Lo vencido y la cuota de hoy de cada cliente de la ruta." :action="headerAction">
    <AppButton v-if="mapAction" :label="mapAction.label" variant="outline" :to="mapAction.to" :icon="mapAction.icon" collapse />
    <AppButton v-if="listAction" :label="listAction.label" variant="outline" :to="listAction.to" :icon="listAction.icon" collapse />
  </AppPageHeader>

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notice" :icon="notice.icon" :title="notice.title" :description="notice.text">
    <div class="flex flex-wrap justify-center gap-2">
      <AppButton v-if="notice.actionTo" :label="notice.actionLabel" :to="notice.actionTo" icon="icon-[solar--add-circle-linear]" />
      <AppButton v-if="notice.retry" label="Reintentar" variant="outline" icon="icon-[solar--refresh-linear]" @click="retry" />
    </div>
  </AppEmpty>

  <div v-else class="flex flex-col gap-4">
    <CashClosedAlert />
    <AppHeroCard v-if="hero" label="Cobrado hoy" :value="hero.value" :goal="hero.goal" :note="hero.note" :split="hero.split">
      <div v-if="noPayLabel" class="text-sm text-hero-muted">{{ noPayLabel }}</div>
    </AppHeroCard>

    <AppInputSearch v-model="search" placeholder="Buscar cliente o crédito" />

    <AppTabs v-model="tab" :tabs="tabs" />

    <template v-if="tab === 'pending'">
      <p class="text-caption text-muted-foreground">{{ sortLabel }}</p>
      <AppEmpty v-if="!pendingTotal" icon="icon-[solar--check-circle-linear]" :title="emptyPending.title" :description="emptyPending.text">
        <AppButton v-if="emptyPending.action" :label="emptyPending.action.label" :to="emptyPending.action.to" :icon="emptyPending.action.icon" />
      </AppEmpty>
      <div v-else class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <PaymentDayItem v-for="item in pending" :key="item.loan_id" :item="item" />
      </div>
      <AppInfiniteScroll v-if="pendingTotal" :has-more="hasMorePending" :show-end="pendingTotal > 20" @load-more="showMorePending" />
    </template>

    <template v-else>
      <AppEmpty v-if="!done.length" title="Aún no has visitado a nadie" description="Cuando cobres o marques &quot;No pagó&quot; aparecen aquí." />
      <AppCard v-else padding="sm">
        <ul class="flex flex-col divide-y divide-border">
          <li v-for="item in done" :key="item.loan_id" class="flex items-center gap-3 py-2.5">
            <ClientIdentity :name="item.client.name" :photo="item.client.photo_url" :detail="item.detail" :to="item.showTo" class="min-w-0 flex-1" />
            <div class="flex shrink-0 flex-col items-end gap-1">
              <AppBadge :label="item.amountLabel" :tone="item.paid ? 'success' : 'danger'" dot />
              <AppBadge v-if="item.syncLabel" :label="item.syncLabel" tone="warning" icon="icon-[solar--cloud-upload-linear]" />
            </div>
          </li>
        </ul>
      </AppCard>
      <AppButton v-if="listAction" :label="listAction.label" variant="ghost" :to="listAction.to" :icon="listAction.icon" class="self-start" />
    </template>
  </div>
</template>
