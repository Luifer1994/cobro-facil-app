<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppDatePicker } from '@/components/ui/inputs'
import { CashOpenModal } from '@/modules/cashSessions/components'
import { useCashBoard } from '@/modules/cashSessions/composables'

const {
  loading, date, maxDate, dateLabel, hero, rows, canOpenMine, openMine, openFormVisible, openTarget, openBase, openNote, openError, startOpen, saveOpen, opening,
} = useCashBoard()
</script>

<template>
  <AppPageHeader :eyebrow="dateLabel" title="Liquidación del día" description="Abre la caja de cada cobrador con su base y liquídala cuando vuelva.">
    <AppDatePicker v-model="date" :max-date="maxDate" class="w-40" />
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
              <b class="block truncate">{{ row.name }}</b>
              <span class="text-caption text-muted-foreground">Ruta {{ row.route }} · {{ row.detail }}</span>
            </div>
            <AppBadge :label="row.status.label" :tone="row.status.tone" dot />
          </div>

          <dl v-if="row.figures.length" class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div v-for="figure in row.figures" :key="figure.label" class="min-w-0 rounded-xl bg-muted px-3 py-2">
              <dt class="text-caption text-muted-foreground">{{ figure.label }}</dt>
              <dd class="truncate font-display text-body-sm font-bold tabular-nums">{{ figure.value }}</dd>
            </div>
          </dl>

          <AppAlert v-if="row.negative" tone="warning" title="Prestó más de lo que tenía">Falta registrar una recarga de base.</AppAlert>

          <ul v-if="row.closed.length" class="flex flex-col gap-1 text-body-sm">
            <li v-for="session in row.closed" :key="session.id">
              <RouterLink :to="session.to" class="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-muted">
                <span class="text-muted-foreground">Caja {{ session.label }}</span>
                <span class="flex items-center gap-2"><b class="tabular-nums">{{ session.value }}</b><AppBadge :label="session.difference === 0 ? 'Cuadró' : 'Con diferencia'" :tone="session.difference === 0 ? 'success' : 'danger'" /></span>
              </RouterLink>
            </li>
          </ul>

          <div class="flex items-center justify-between gap-2 border-t border-border pt-3">
            <span v-if="row.toDeliver" class="text-body-sm">Debe entregar <b class="font-display tabular-nums">{{ row.toDeliver }}</b></span>
            <span v-else class="text-body-sm text-muted-foreground">Sin caja abierta</span>
            <AppButton v-if="row.settleTo" label="Liquidar" icon="icon-[solar--calculator-linear]" size="sm" :to="row.settleTo" />
            <AppButton v-else label="Abrir caja" icon="icon-[solar--wallet-money-linear]" size="sm" variant="outline" @click="startOpen(row)" />
          </div>
        </div>
      </AppCard>
    </div>

    <AppAlert tone="info">La cuenta de cada cobrador sale sola de lo que registró en la calle. Tú solo cuentas el efectivo que entrega.</AppAlert>
  </div>

  <CashOpenModal v-model:visible="openFormVisible" v-model:base="openBase" v-model:note="openNote" :target="openTarget" :saving="opening" :error="openError" @save="saveOpen" />
</template>
