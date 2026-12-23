<script setup>
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard } from '@/components/ui/display'
import { AppEmpty } from '@/components/ui/feedback'

// Plan en vivo: total, cuota, fechas y la cuenta de la entrega; debajo van los botones (slot) y, plegadas, las cuotas con
// los días que se saltan. `summary` sale de useLoanPlan (null sin monto).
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

      <AppCard title="La cuenta">
        <dl class="flex flex-col divide-y divide-border text-body-sm tabular-nums">
          <div v-for="line in summary.breakdown" :key="line.label" :class="['flex justify-between gap-3 py-2', line.strong && 'text-body font-bold']">
            <dt>{{ line.label }}</dt>
            <dd :class="line.strong ? '' : 'font-semibold'">{{ line.value }}</dd>
          </div>
        </dl>
      </AppCard>
    </template>

    <AppCard v-else>
      <AppEmpty icon="icon-[solar--calculator-linear]" title="El plan aparece aquí" description="Escribe cuánta plata le entregas." />
    </AppCard>

    <slot />

    <details v-if="summary" class="group rounded-xl border border-border bg-card">
      <summary class="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 marker:content-none">
        <b class="text-body-sm">Ver las {{ summary.rows.length }} cuotas</b>
        <span class="icon-[solar--alt-arrow-down-linear] size-5 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div class="flex flex-col gap-3 border-t border-border px-4 py-4">
        <div v-if="summary.skipped.length" class="flex flex-col gap-1.5">
          <span class="text-caption text-muted-foreground">Días que se saltan</span>
          <div class="flex flex-wrap gap-1.5">
            <AppBadge v-for="skip in summary.skipped" :key="skip.key" :label="skip.label" />
          </div>
        </div>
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
      </div>
    </details>
  </div>
</template>
