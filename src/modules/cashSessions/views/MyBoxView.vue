<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppHeroCard } from '@/components/ui/cobro'
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'
import { useMyBox } from '@/modules/cashSessions/composables'

const { loading, hasBox, closedText, openTo, expensesOther, eyebrow, expected, negative, heroNote, rows, others, othersTotal, movements } = useMyBox()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Mi caja" description="Cómo va tu caja con cada cobro, crédito y gasto. La cierra la oficina al liquidar." />

  <AppLoading v-if="loading" variant="cards" :rows="2" />
  <AppEmpty v-else-if="!hasBox" title="Tu caja no está abierta" :description="closedText" icon="icon-[solar--safe-square-linear]">
    <AppButton v-if="openTo" label="Abrir mi caja" icon="icon-[solar--safe-square-linear]" :to="openTo" />
  </AppEmpty>

  <div v-else class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
    <div class="flex min-w-0 flex-col gap-4">
      <AppHeroCard label="Llevas en efectivo (lo que entregas al liquidar)" :value="expected" :note="heroNote" />
      <AppAlert v-if="negative" tone="warning" title="Prestaste más de lo que tenías">Pide en la oficina que registren la recarga de base que te dieron.</AppAlert>

      <AppCard title="Cómo se calcula">
        <div class="flex flex-col">
          <div v-for="row in rows" :key="row.key" class="flex items-center gap-3 border-b border-dashed border-border py-2.5 text-body-sm">
            <span :class="['grid size-6.5 shrink-0 place-items-center rounded-full font-extrabold', row.tone]">{{ row.op }}</span>
            <span class="min-w-0 flex-1">{{ row.label }}</span>
            <b class="shrink-0 tabular-nums">{{ row.value }}</b>
          </div>
        </div>
      </AppCard>

      <AppCard title="Otros medios" subtitle="No pasan por tu mano: no se suman al efectivo.">
        <p v-if="!others.length" class="text-body-sm text-muted-foreground">Todo lo cobraste en efectivo.</p>
        <ul v-else class="flex flex-col divide-y divide-border">
          <li v-for="method in others" :key="method.id" class="flex items-center justify-between gap-3 py-2.5 text-body-sm">
            <PaymentMethodIdentity :name="method.name" :logo-url="method.logo_url" :detail="method.detail" />
            <b class="shrink-0 tabular-nums">{{ method.value }}</b>
          </li>
        </ul>
        <p v-if="others.length" class="mt-2 flex justify-between text-body-sm"><span class="text-muted-foreground">Total</span><b class="tabular-nums">{{ othersTotal }}</b></p>
        <p v-if="expensesOther" class="mt-2 flex justify-between border-t border-border pt-2 text-body-sm"><span class="text-muted-foreground">Gastos pagados con otros medios</span><b class="tabular-nums">{{ expensesOther }}</b></p>
      </AppCard>
    </div>

    <AppCard title="Movimientos" :subtitle="movements.length ? `${movements.length} desde que abrió` : 'Aún no hay movimientos.'">
      <ul class="flex flex-col divide-y divide-border">
        <li v-for="move in movements" :key="move.id" class="flex items-center gap-2 py-1">
          <AppListItem :title="move.title" :subtitle="move.subtitle" :icon="move.icon" :icon-tone="move.tone" class="min-w-0 flex-1" />
          <div class="flex shrink-0 flex-col items-end gap-1">
            <b :class="['tabular-nums text-body-sm', move.valueTone]">{{ move.value }}</b>
            <AppBadge v-if="move.sync" :label="move.sync.label" :tone="move.sync.tone" :icon="move.sync.icon" />
          </div>
        </li>
      </ul>
    </AppCard>
  </div>
</template>
