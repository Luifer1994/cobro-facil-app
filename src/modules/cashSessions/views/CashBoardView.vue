<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppDatePicker } from '@/components/ui/inputs'
import { CashOpenModal, CashTopUpModal } from '@/modules/cashSessions/components'
import { useCashBoard } from '@/modules/cashSessions/composables'

const {
  loading, date, maxDate, dateLabel, hero, rows, canOpenMine, openMine, historyTo, openFormVisible, openTarget, openAccounts, openTotal, openNote, openError, startOpen, saveOpen, opening,
  topUpVisible, topUpTarget, topUpAccounts, topUpTotal, canTopUp, topUpNote, topUpError, startRowTopUp, saveTopUp, toppingUp,
} = useCashBoard()
</script>

<template>
  <AppPageHeader :eyebrow="dateLabel" title="Liquidación del día" description="Cada persona tiene una caja (sirve en todas sus rutas): ábrela con su base y liquídala cuando vuelva.">
    <AppDatePicker v-model="date" :max-date="maxDate" class="w-40" />
    <AppButton label="Historial" icon="icon-[solar--history-linear]" variant="outline" :to="historyTo" collapse />
    <AppButton v-if="canOpenMine" label="Abrir mi caja" icon="icon-[solar--safe-square-linear]" variant="outline" collapse @click="openMine" />
  </AppPageHeader>

  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <div v-else class="flex flex-col gap-4">
    <AppHeroCard v-if="hero" label="Deben entregar en las cajas abiertas" :value="hero.value" :note="hero.note" :split="hero.split" />

    <AppEmpty v-if="!rows.length" icon="icon-[solar--wallet-money-linear]" title="Sin cobradores" description="Asigna cobradores a las rutas para abrirles caja." />

    <div v-else class="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      <AppCard v-for="row in rows" :key="row.key">
        <div class="flex flex-col gap-3">
          <div class="flex items-start gap-3">
            <span class="mt-1.5 size-2.5 shrink-0 rounded-full" :style="{ background: `var(${row.color})` }" />
            <div class="min-w-0 flex-1">
              <b class="block truncate">{{ row.title }}</b>
              <span class="text-caption text-muted-foreground">{{ row.routesLabel }}</span>
            </div>
            <AppBadge :label="row.status.label" :tone="row.status.tone" dot />
          </div>

          <!-- La caja abierta: lo que va desde que se abrió (no lo de las cajas ya liquidadas). -->
          <section v-if="row.settleTo" class="flex flex-col gap-2 rounded-xl border border-border p-3">
            <div class="flex flex-wrap items-baseline justify-between gap-x-2">
              <b class="text-body-sm">{{ row.openTitle }}</b>
              <span class="text-caption text-muted-foreground">{{ row.openBy }}</span>
            </div>
            <dl class="grid grid-cols-2 gap-2">
              <div v-for="figure in row.figures" :key="figure.label" class="min-w-0 rounded-lg bg-muted px-3 py-2">
                <dt class="truncate text-caption text-muted-foreground">{{ figure.label }}</dt>
                <dd class="truncate font-display text-body-sm font-bold tabular-nums">{{ figure.value }}</dd>
              </div>
            </dl>
            <div v-if="row.accounts.length > 1" class="flex flex-wrap gap-1.5">
              <span v-for="account in row.accounts" :key="account.id" :class="['rounded-full bg-muted px-2.5 py-1 text-caption', account.negative && 'text-danger']">{{ account.label }} <b class="tabular-nums">{{ account.value }}</b></span>
            </div>
            <p v-if="row.others" class="text-caption text-muted-foreground">{{ row.others }}</p>
            <AppAlert v-if="row.negative" tone="warning" title="Prestó más de lo que tenía">Falta registrar una recarga de base.</AppAlert>
            <span class="text-body-sm">Responde por <b class="font-display tabular-nums">{{ row.toDeliver }}</b></span>
            <div class="grid grid-cols-2 gap-2">
              <AppButton label="Recargar" icon="icon-[solar--add-circle-linear]" size="sm" variant="outline" @click="startRowTopUp(row)" />
              <AppButton label="Liquidar" icon="icon-[solar--calculator-linear]" size="sm" :to="row.settleTo" />
            </div>
          </section>
          <div v-else class="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border p-3">
            <span class="text-caption text-muted-foreground">{{ row.closedText }}</span>
            <AppButton label="Abrir caja" icon="icon-[solar--wallet-money-linear]" size="sm" variant="outline" class="shrink-0" @click="startOpen(row, row.suggested_base)" />
          </div>

          <div v-if="row.closed.length" class="flex flex-col gap-1">
            <span class="text-caption font-semibold text-muted-foreground">Liquidadas este día · entregó</span>
            <ul class="flex flex-col gap-0.5 text-body-sm">
              <li v-for="session in row.closed" :key="session.id">
                <RouterLink :to="session.to" class="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-muted">
                  <span class="text-muted-foreground">{{ session.label }}</span>
                  <span class="flex items-center gap-2"><b class="tabular-nums">{{ session.value }}</b><AppBadge :label="session.badge.label" :tone="session.badge.tone" /></span>
                </RouterLink>
              </li>
            </ul>
          </div>

          <p v-if="row.dayLabel" class="border-t border-border pt-2 text-caption text-muted-foreground">{{ row.dayLabel }}</p>
        </div>
      </AppCard>
    </div>

    <AppAlert tone="info">La cuenta de cada cobrador sale sola de lo que registró en la calle. Tú solo cuentas el efectivo que entrega.</AppAlert>
  </div>

  <CashOpenModal v-model:visible="openFormVisible" v-model:accounts="openAccounts" v-model:note="openNote" :target="openTarget" :total="openTotal" :saving="opening" :error="openError" @save="saveOpen" />
  <CashTopUpModal v-model:visible="topUpVisible" v-model:accounts="topUpAccounts" v-model:note="topUpNote" :target="topUpTarget" :total="topUpTotal" :can-save="canTopUp" :saving="toppingUp" :error="topUpError" @save="saveTopUp" />
</template>
