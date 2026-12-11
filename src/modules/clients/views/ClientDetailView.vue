<script setup>
import { AppLocationPicker } from '@/components/map'
import { AppButton, AppButtonIconCall, AppButtonIconEdit, AppButtonWhatsApp } from '@/components/ui/buttons'
import { AppInstallments, AppLoanStatus, AppPayCalendar, AppScore } from '@/components/ui/cobro'
import { AppAvatar, AppBadge, AppCard, AppKeyValue, AppPageHeader, AppProgress } from '@/components/ui/display'
import { AppEmpty, AppLoading, AppSkeleton } from '@/components/ui/feedback'
import { useClientDetail } from '@/modules/clients/composables'

const {
  loading, notFound, client, eyebrow, documentLabel, since, status, payState, data, location, directions, photos, canUpdate, editTo,
  activeLoans, pastLoans, today, behavior, loadingBehavior, behaviorOffline, summary, canLend, lendTo,
} = useClientDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este cliente" description="Puede que lo hayan quitado. Vuelve al listado." />

  <template v-else>
    <AppPageHeader :eyebrow="eyebrow" :title="client.name" :description="since">
      <AppButtonWhatsApp v-if="client.phone" :phone="client.phone" class="hidden sm:inline-flex" />
      <AppButtonIconCall v-if="client.phone" :phone="client.phone" />
      <AppButtonIconEdit v-if="canUpdate" :to="editTo" />
    </AppPageHeader>

    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
      <div class="flex min-w-0 flex-col gap-4">
        <!-- Quién es: foto, cédula, estado y un resumen de su historia. -->
        <AppCard>
          <div class="flex flex-wrap items-center gap-4">
            <AppAvatar :name="client.name" :src="client.photo_url" size="xl" />
            <div class="flex min-w-0 flex-1 flex-col gap-2">
              <span class="text-body-sm text-muted-foreground">CC {{ documentLabel }}</span>
              <div class="flex flex-wrap gap-2">
                <AppBadge v-if="client.is_blocked" :label="status.label" :tone="status.tone" dot />
                <AppBadge v-if="payState" :label="payState.label" :tone="payState.tone" dot />
                <AppBadge v-if="behavior?.score" :label="behavior.label" :tone="behavior.tone" />
                <AppBadge v-if="client.occupation" :label="client.occupation" />
              </div>
            </div>
            <AppButtonWhatsApp v-if="client.phone" :phone="client.phone" class="w-full sm:hidden" />
          </div>
          <dl class="mt-4 grid grid-cols-3 divide-x divide-border rounded-xl bg-muted/60 py-3 text-center">
            <div v-for="item in summary" :key="item.label" class="flex min-w-0 flex-col gap-0.5 px-2">
              <dt class="truncate text-caption text-muted-foreground">{{ item.label }}</dt>
              <dd class="truncate font-display text-heading-sm tabular-nums">{{ item.value }}</dd>
            </div>
          </dl>
        </AppCard>

        <!-- El crédito activo (uno por ruta): cifras, cuotas y qué hacer. -->
        <AppCard v-for="loan in activeLoans" :key="loan.id">
          <div class="flex items-start justify-between gap-3">
            <div class="flex min-w-0 flex-col">
              <span class="text-caption font-semibold uppercase tracking-wide text-muted-foreground">Crédito activo · {{ loan.code }}{{ loan.routeName ? ` · ${loan.routeName}` : '' }}</span>
              <b class="mt-1 font-display text-display-sm tabular-nums">{{ loan.balance }}</b>
              <span class="text-caption text-muted-foreground">saldo de {{ loan.total }}</span>
            </div>
            <AppLoanStatus :status="loan.state" />
          </div>
          <AppProgress :value="loan.progress" label="Avance del crédito" class="mt-3 h-2" />
          <dl class="mt-3 grid grid-cols-3 gap-2">
            <div v-for="figure in loan.figures" :key="figure.label" class="flex min-w-0 flex-col rounded-xl bg-muted/60 px-3 py-2">
              <dt class="truncate text-caption text-muted-foreground">{{ figure.label }}</dt>
              <dd :class="['truncate font-semibold tabular-nums', figure.tone]">{{ figure.value }}</dd>
              <dd v-if="figure.hint" class="text-[11px] leading-tight text-muted-foreground">{{ figure.hint }}</dd>
            </div>
          </dl>
          <p class="mt-3 text-caption text-muted-foreground">{{ loan.terms }}</p>
          <template v-if="loan.installments.length">
            <h3 class="mb-2 mt-4 text-body-sm font-semibold">Cuotas</h3>
            <AppInstallments :cuotas="loan.installments" :today="today" />
          </template>
          <div class="mt-4 flex flex-wrap gap-2">
            <AppButton v-if="loan.collectTo" label="Cobrar" icon="icon-[solar--wallet-money-linear]" :to="loan.collectTo" class="flex-1 sm:flex-none" />
            <AppButton v-if="loan.to" label="Ver el crédito" icon="icon-[solar--eye-linear]" variant="outline" :to="loan.to" class="flex-1 sm:flex-none" />
            <AppButton v-if="loan.renewTo" label="Renovar" icon="icon-[solar--refresh-linear]" variant="ghost" :to="loan.renewTo" class="flex-1 sm:flex-none" />
          </div>
        </AppCard>

        <AppCard v-if="!activeLoans.length" title="Sin crédito activo">
          <p class="text-body-sm text-muted-foreground">{{ pastLoans.length ? 'Ya pagó o renovó todo lo que debía.' : 'Aún no tiene créditos.' }} {{ canLend ? 'Puedes prestarle desde aquí.' : '' }}</p>
          <AppButton v-if="canLend" label="Prestar" icon="icon-[solar--hand-money-linear]" :to="lendTo" class="mt-3" />
        </AppCard>

        <!-- Cómo paga: puntaje, % a tiempo, atrasos y el calendario de las últimas semanas. -->
        <AppCard title="Cómo paga" subtitle="En todas sus rutas, cuota por cuota.">
          <AppSkeleton v-if="loadingBehavior" class="h-40" />
          <p v-else-if="behaviorOffline" class="text-body-sm text-muted-foreground">Con señal verás su puntaje y cómo ha pagado.</p>
          <div v-else-if="behavior" class="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
            <div class="flex min-w-0 flex-col gap-4">
              <div class="flex items-center gap-3">
                <AppScore v-if="behavior.score" :value="behavior.score" size="lg" />
                <span v-else class="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground"><span class="icon-[solar--user-plus-rounded-linear] size-5" aria-hidden="true" /></span>
                <div class="flex min-w-0 flex-col">
                  <b>{{ behavior.label }}</b>
                  <span class="text-caption text-muted-foreground">{{ behavior.text }}</span>
                </div>
              </div>
              <div class="flex items-end gap-2">
                <b class="font-display text-display-sm tabular-nums">{{ behavior.onTime }}</b>
                <span class="pb-1.5 text-body-sm text-muted-foreground">de las cuotas a tiempo</span>
              </div>
              <dl :class="['grid gap-2', behavior.stats.length === 4 ? 'grid-cols-4' : 'grid-cols-2']">
                <div v-for="stat in behavior.stats" :key="stat.label" class="flex min-w-0 flex-col">
                  <dt class="truncate text-caption text-muted-foreground">{{ stat.label }}</dt>
                  <dd :class="['font-semibold tabular-nums', stat.danger && 'text-danger']">{{ stat.value }}</dd>
                </div>
              </dl>
              <p class="text-caption text-muted-foreground">{{ [behavior.loans, behavior.lastPayment].filter(Boolean).join(' · ') }}</p>
            </div>
            <div v-if="behavior.calendar.length" class="flex flex-col gap-1.5">
              <span class="text-caption font-semibold text-muted-foreground">Últimas 5 semanas</span>
              <div class="grid max-w-75 grid-cols-7 gap-1 text-center text-[10px] font-semibold text-muted-foreground" aria-hidden="true">
                <span v-for="(day, index) in behavior.weekdays" :key="index">{{ day }}</span>
              </div>
              <AppPayCalendar :visits="behavior.calendar" />
            </div>
          </div>
        </AppCard>

        <AppCard v-if="pastLoans.length" title="Créditos anteriores">
          <ul class="-mx-2 flex flex-col">
            <li v-for="loan in pastLoans" :key="loan.id">
              <component :is="loan.to ? 'RouterLink' : 'div'" :to="loan.to" :class="['flex items-center gap-3 rounded-xl px-2 py-3', loan.to && 'transition hover:bg-muted/60']">
                <span class="flex min-w-0 flex-1 flex-col">
                  <b class="truncate text-body-sm">{{ loan.title }}</b>
                  <span :class="['truncate text-caption tabular-nums', loan.late ? 'text-warning' : 'text-muted-foreground']">{{ loan.detail }}</span>
                </span>
                <AppLoanStatus :status="loan.state" />
                <span v-if="loan.to" class="icon-[solar--alt-arrow-right-linear] size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </component>
            </li>
          </ul>
        </AppCard>
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <template v-if="location">
          <AppLocationPicker :model-value="location" readonly />
          <div class="-mt-2 grid grid-cols-2 gap-2">
            <AppButton v-for="item in directions" :key="item.label" :label="item.label" :icon="item.icon" variant="outline" size="sm" as="a" :href="item.href" target="_blank" rel="noopener" />
          </div>
        </template>
        <AppCard v-else tone="muted">
          <p class="text-body-sm text-muted-foreground">Sin pin de la casa. Edita el cliente para ponerlo en el mapa.</p>
        </AppCard>

        <AppCard title="Datos">
          <AppKeyValue :items="data" />
        </AppCard>

        <AppCard v-if="photos.length" title="Fotos">
          <div class="grid grid-cols-2 gap-3">
            <a v-for="photo in photos" :key="photo.field" :href="photo.url" target="_blank" rel="noopener" class="relative block aspect-4/3 overflow-hidden rounded-xl bg-muted">
              <img :src="photo.url" :alt="`Foto: ${photo.title}`" class="size-full object-cover" loading="lazy" />
              <span class="absolute bottom-2 left-2 rounded-full bg-card px-2.5 py-0.5 text-caption font-semibold">{{ photo.title }}</span>
            </a>
          </div>
        </AppCard>
      </div>
    </div>
  </template>
</template>
