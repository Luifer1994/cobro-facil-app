<script setup>
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard } from '@/components/ui/display'
import { AppEmpty } from '@/components/ui/feedback'

// Plan de cuotas en vivo: total, cuota, fechas, días que se saltan y la tabla. `summary` sale de useLoanPlan (null sin monto).
defineProps({ summary: { type: Object, default: null } })
</script>

<template>
  <div class="flex flex-col gap-4">
    <template v-if="summary">
      <AppHeroCard label="Total a pagar" :value="summary.total" :note="summary.note" :split="summary.split">
        <div class="flex flex-col gap-0.5 text-sm text-hero-muted">
          <span>Primera cuota: <b class="text-hero-foreground">{{ summary.firstLabel }}</b></span>
          <span>Termina el <b class="text-hero-foreground">{{ summary.endLabel }}</b> · {{ summary.daysLabel }}</span>
        </div>
      </AppHeroCard>

      <AppCard title="Cuenta de la entrega" subtitle="El cliente debe el préstamo completo con su interés.">
        <dl class="flex flex-col divide-y divide-border text-body-sm tabular-nums">
          <div v-for="line in summary.breakdown" :key="line.label" :class="['flex justify-between gap-3 py-2', line.strong && 'text-body font-bold']">
            <dt>{{ line.label }}</dt>
            <dd :class="line.strong ? '' : 'font-semibold'">{{ line.value }}</dd>
          </div>
        </dl>
      </AppCard>

      <AppCard v-if="summary.skipped.length" title="Días que se saltan" subtitle="Ninguna cuota cae en estos días.">
        <div class="flex flex-wrap gap-1.5">
          <AppBadge v-for="skip in summary.skipped" :key="skip.key" :label="skip.label" />
        </div>
      </AppCard>

      <AppCard title="Plan de cuotas">
        <div class="max-h-80 overflow-auto">
          <table class="w-full text-body-sm tabular-nums">
            <thead class="sticky top-0 bg-card text-caption text-muted-foreground">
              <tr><th class="py-2 pr-2 text-left font-semibold">#</th><th class="px-2 py-2 text-left font-semibold">Fecha</th><th class="py-2 pl-2 text-right font-semibold">Valor</th></tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="row in summary.rows" :key="row.n">
                <td class="py-2 pr-2 text-muted-foreground">{{ row.n }}</td>
                <td class="px-2 py-2 capitalize">{{ row.date }}</td>
                <td class="py-2 pl-2 text-right font-semibold">{{ row.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppCard>
    </template>

    <AppCard v-else>
      <AppEmpty icon="icon-[solar--calculator-linear]" title="El plan aparece aquí" description="Escribe el monto y el número de cuotas." />
    </AppCard>

    <slot />
  </div>
</template>
