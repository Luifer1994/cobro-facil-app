<script setup>
import { AppWeekdays } from '@/components/ui/cobro'
import { AppField } from '@/components/ui/forms'
import { AppSelectButton, AppSwitch } from '@/components/ui/inputs'
import { holidaysWord } from '@/lib/country'

// "Más opciones" de un crédito, plegado: ya vienen con las del negocio (o las del crédito anterior) y casi nunca se tocan.
// `summary` dice cómo están sin abrir; `open` lo abre solo si hay un error ahí. Los cargos van en el slot.
defineProps({
  summary: { type: String, default: '' },
  open: Boolean,
  roundingOptions: { type: Array, default: () => [] },
  error: { type: Function, required: true },
})
const offDays = defineModel('offDays', { type: Array, default: () => [] })
const skipHolidays = defineModel('skipHolidays', { type: Boolean, default: true })
const rounding = defineModel('rounding', { type: Number, default: 100 })
</script>

<template>
  <details class="group rounded-xl border border-border" :open="open">
    <summary class="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 marker:content-none">
      <span class="flex min-w-0 flex-col">
        <b class="text-body-sm">Más opciones</b>
        <span class="text-caption text-muted-foreground">{{ summary }}</span>
      </span>
      <span class="icon-[solar--alt-arrow-down-linear] size-5 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div class="flex flex-col gap-4 border-t border-border px-4 py-4">
      <AppField label="Días que NO se cobra" name="loan-off-days" hint="Toca un día para quitarlo o volverlo a poner." :error="error('off_days')">
        <AppWeekdays v-model="offDays" />
      </AppField>
      <AppSwitch v-model="skipHolidays" name="loan-holidays" :label="`Saltar ${holidaysWord()}: la cuota pasa al siguiente día hábil`" />
      <AppField label="Redondear la cuota a" name="loan-rounding" :error="error('rounding')">
        <AppSelectButton v-model="rounding" :options="roundingOptions" size="sm" />
      </AppField>
      <slot />
    </div>
  </details>
</template>
