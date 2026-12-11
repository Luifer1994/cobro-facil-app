<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { CashOpenModal } from '@/modules/cashSessions/components'
import { useCashSessionDetail } from '@/modules/cashSessions/composables'
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'

const {
  loading, notFound, session, isOpen, title, eyebrow, rows, expectedLabel, negative, others, othersTotal, topUps, result,
  counted, closeNote, difference, closeError, canClose, closing, saveClose,
  topUpVisible, topUpAmount, topUpNote, topUpError, startTopUp, saveTopUp, toppingUp,
  openFormVisible, openTarget, openBase, openNote, openError, saveOpen, opening, startNext,
} = useCashSessionDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="2" />
  <AppEmpty v-else-if="notFound" title="No encontramos esta caja" description="Puede que sea de una ruta que no ves." />

  <template v-else>
    <AppPageHeader :eyebrow="eyebrow" :title="title">
      <AppButton v-if="isOpen" label="Recargar base" icon="icon-[solar--add-circle-linear]" variant="outline" collapse @click="startTopUp(session.id)" />
    </AppPageHeader>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
      <div class="flex min-w-0 flex-col gap-4">
        <AppCard title="Lo que dice el sistema">
          <div class="flex flex-col">
            <div v-for="row in rows" :key="row.key" class="flex items-center gap-3 border-b border-dashed border-border py-2.5 text-body-sm">
              <span :class="['grid size-6.5 shrink-0 place-items-center rounded-full font-extrabold', row.tone]">{{ row.op }}</span>
              <span class="min-w-0 flex-1">{{ row.label }}<span v-if="row.note" class="text-muted-foreground"> · {{ row.note }}</span></span>
              <b class="shrink-0 tabular-nums">{{ row.value }}</b>
            </div>
            <div class="flex items-center gap-3 py-2.5">
              <span class="grid size-6.5 shrink-0 place-items-center rounded-full bg-foreground font-extrabold text-background">=</span>
              <span class="min-w-0 flex-1 font-semibold">Debe entregar en efectivo</span>
              <b class="shrink-0 font-display text-heading-md tabular-nums">{{ expectedLabel }}</b>
            </div>
          </div>
          <AppAlert v-if="negative" tone="warning" title="Prestó más de lo que tenía">Registra la recarga de base que le diste.</AppAlert>
        </AppCard>

        <AppCard title="Otros medios" subtitle="No pasan por su mano: confírmalos con tu app del banco.">
          <p v-if="!others.length" class="text-body-sm text-muted-foreground">Todo lo cobró en efectivo.</p>
          <ul v-else class="flex flex-col divide-y divide-border">
            <li v-for="method in others" :key="method.id" class="flex items-center justify-between gap-3 py-2.5 text-body-sm">
              <PaymentMethodIdentity :name="method.name" :logo-url="method.logo_url" :detail="method.detail" />
              <b class="shrink-0 tabular-nums">{{ method.value }}</b>
            </li>
          </ul>
          <p v-if="others.length" class="mt-2 flex justify-between text-body-sm"><span class="text-muted-foreground">Total</span><b class="tabular-nums">{{ othersTotal }}</b></p>
        </AppCard>

        <AppCard v-if="topUps.length" title="Recargas de base">
          <ul class="flex flex-col divide-y divide-border">
            <li v-for="topUp in topUps" :key="topUp.id"><AppListItem :title="topUp.label" :subtitle="topUp.detail" icon="icon-[solar--add-circle-linear]" /></li>
          </ul>
        </AppCard>
      </div>

      <div class="flex min-w-0 flex-col gap-4 lg:sticky lg:top-20">
        <AppCard v-if="isOpen" title="Efectivo que entregó">
          <form class="flex flex-col gap-4" novalidate @submit.prevent="saveClose">
            <AppField label="Contado" name="cash-counted" required :error="closeError('counted_cash')">
              <AppInputMoney id="cash-counted" v-model="counted" />
            </AppField>
            <AppAlert v-if="difference" :tone="difference.tone" :title="difference.title">{{ difference.text }}</AppAlert>
            <AppField label="Nota" name="cash-close-note" :required="!!difference && difference.tone !== 'success'" :error="closeError('note')">
              <AppTextarea id="cash-close-note" v-model="closeNote" :rows="2" :maxlength="255" placeholder="Ej.: faltan $ 2.000 de un cambio, los repone mañana" />
            </AppField>
            <AppButtonSave type="submit" label="Liquidar caja" block :loading="closing" :disabled="!canClose" />
          </form>
        </AppCard>

        <template v-else-if="result">
          <AppAlert :tone="result.tone" :title="result.title">Entregó {{ result.counted }}. {{ result.note }}</AppAlert>
          <AppButton label="Abrir la siguiente caja" icon="icon-[solar--wallet-money-linear]" block @click="startNext" />
        </template>
      </div>
    </div>

    <AppModal v-model:visible="topUpVisible" title="Recargar base" description="El cobrador la ve en su celular en la próxima sincronización.">
      <form class="flex flex-col gap-4" novalidate @submit.prevent="saveTopUp">
        <AppField label="Valor" name="cash-top-up" required :error="topUpError('amount')"><AppInputMoney id="cash-top-up" v-model="topUpAmount" /></AppField>
        <AppField label="Para qué" name="cash-top-up-note"><AppTextarea id="cash-top-up-note" v-model="topUpNote" :rows="2" :maxlength="255" placeholder="Opcional · p. ej. para un crédito grande" /></AppField>
        <div class="flex justify-end gap-2">
          <AppButton type="button" label="Cancelar" variant="ghost" @click="topUpVisible = false" />
          <AppButtonSave type="submit" label="Recargar" :loading="toppingUp" :disabled="!topUpAmount" />
        </div>
      </form>
    </AppModal>

    <CashOpenModal v-model:visible="openFormVisible" v-model:base="openBase" v-model:note="openNote" :target="openTarget" :saving="opening" :error="openError" @save="saveOpen" />
  </template>
</template>
