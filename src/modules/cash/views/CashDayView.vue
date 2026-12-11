<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppCashCount } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppLoading } from '@/components/ui/feedback'
import { useCollectorCash } from '@/modules/cash/composables'

const { loading, dateLabel, rows, inHand, totalLabel, inHandLabel, baseNote, otherLabel, movements, count, expenseTo } = useCollectorCash()
</script>

<template>
  <AppPageHeader :eyebrow="dateLabel" title="Mi caja" description="Lo que debes tener en la mano: sale de lo que registraste hoy, también sin señal." />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <div v-else class="grid gap-4 lg:grid-cols-2">
    <div class="flex min-w-0 flex-col gap-4">
      <AppCard title="Cuenta del día">
        <div class="flex flex-col">
          <div v-for="row in rows" :key="row.label" class="flex items-center gap-3 border-b border-dashed border-border py-2.5 text-body-sm">
            <span :class="['grid size-6.5 shrink-0 place-items-center rounded-full font-extrabold', row.tone]">{{ row.op }}</span>
            <span class="min-w-0 flex-1">{{ row.label }}</span>
            <b class="shrink-0 tabular-nums">{{ row.value }}</b>
          </div>
          <div class="flex items-center gap-3 py-2.5">
            <span class="grid size-6.5 shrink-0 place-items-center rounded-full bg-foreground font-extrabold text-background">=</span>
            <span class="min-w-0 flex-1 font-semibold">{{ totalLabel }}</span>
            <b class="shrink-0 font-display text-heading-md tabular-nums">{{ inHandLabel }}</b>
          </div>
        </div>
        <p class="flex items-center justify-between gap-2 text-body-sm"><span class="text-muted-foreground">Además, por Nequi y banco</span><b class="tabular-nums">{{ otherLabel }}</b></p>
        <p class="mt-2 text-caption text-muted-foreground">{{ baseNote }}</p>
      </AppCard>

      <AppCard title="Movimientos de hoy">
        <template #actions><AppButton v-if="expenseTo" label="Gasto" icon="icon-[solar--gas-station-linear]" size="sm" variant="ghost" :to="expenseTo" /></template>
        <p v-if="!movements.length" class="text-body-sm text-muted-foreground">Todavía no hay movimientos hoy.</p>
        <ul v-else class="flex flex-col divide-y divide-border">
          <li v-for="row in movements" :key="`${row.kind}-${row.id}`">
            <AppListItem :title="row.title" :subtitle="row.subtitle" :icon="row.icon">
              <template #trail>
                <span class="flex flex-col items-end gap-1">
                  <b :class="['font-display tabular-nums', row.sign < 0 ? 'text-danger' : 'text-foreground']">{{ row.amountLabel }}</b>
                  <AppBadge v-if="row.pending" label="Sin subir" tone="warning" icon="icon-[solar--cloud-upload-linear]" />
                </span>
              </template>
            </AppListItem>
          </li>
        </ul>
      </AppCard>
    </div>

    <AppCard title="Cuenta tu plata" subtitle="Cuenta los billetes y las monedas: te dice si cuadra con lo que debes tener.">
      <AppCashCount v-model="count" :expected="Math.max(0, inHand)" />
    </AppCard>
  </div>
</template>
