<script setup>
import { AppButton, AppButtonSave } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppSelect, AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { CashAccountsList, CashOpenModal } from '@/modules/cashSessions/components'
import { useCashSessionDetail } from '@/modules/cashSessions/composables'
import { PaymentMethodIdentity } from '@/modules/paymentMethods/components'

const {
  loading, notFound, session, isOpen, title, eyebrow, accounts, activity, expectedLabel, negative, others, othersTotal, topUps, result,
  closeRows, closeNote, difference, overDelivered, closeError, canClose, closing, saveClose, deliverOptions,
  topUpVisible, topUpAccounts, topUpTotal, canTopUp, topUpNote, topUpError, startTopUp, saveTopUp, toppingUp,
  openFormVisible, openTarget, openAccounts, openTotal, openNote, openError, saveOpen, opening, startNext,
} = useCashSessionDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="2" />
  <AppEmpty v-else-if="notFound" title="No encontramos esta caja" description="Puede que sea de una ruta que no ves." />

  <template v-else>
    <AppPageHeader :eyebrow="eyebrow" :title="title">
      <AppButton v-if="isOpen" label="Recargar base" icon="icon-[solar--add-circle-linear]" variant="outline" collapse @click="startTopUp" />
    </AppPageHeader>

    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
      <div class="flex min-w-0 flex-col gap-4">
        <AppCard title="Lo que dice el sistema" :subtitle="activity">
          <CashAccountsList :accounts="accounts" :total="expectedLabel" total-label="Responde por (todas sus cuentas)" />
          <AppAlert v-if="negative" tone="warning" title="Sacó más de lo que tenía en una cuenta" class="mt-3">Registra la recarga que le diste a esa cuenta.</AppAlert>
        </AppCard>

        <AppCard title="Llegó a cuentas del negocio" subtitle="No pasa por su mano: confírmalo con la app del banco.">
          <p v-if="!others.length" class="text-body-sm text-muted-foreground">Nada: todo lo recibió en efectivo o en sus cuentas.</p>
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
        <AppCard v-if="isOpen" title="Liquidar" subtitle="Cuenta por cuenta: lo que tiene, lo que entrega y lo que le queda de base.">
          <form class="flex flex-col gap-4" novalidate @submit.prevent="saveClose">
            <div v-for="item in closeRows" :key="item.id" class="flex flex-col gap-2 rounded-xl border border-border p-3">
              <div class="flex items-center justify-between gap-2">
                <PaymentMethodIdentity :name="item.name" :logo-url="item.logo" :system="item.isCash" :detail="`Debería tener ${item.expectedLabel}`" class="min-w-0 flex-1" />
                <AppBadge v-if="item.diffBadge" :label="item.diffBadge.label" :tone="item.diffBadge.tone" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <AppField :label="item.isCash ? 'Tiene (contado)' : 'Tiene (según su app)'" :name="`close-has-${item.id}`" required>
                  <AppInputMoney :id="`close-has-${item.id}`" v-model="item.row.counted" />
                </AppField>
                <AppField label="Entrega" :name="`close-gives-${item.id}`">
                  <AppInputMoney :id="`close-gives-${item.id}`" v-model="item.row.delivered" @update:model-value="item.row.touched = true" />
                </AppField>
              </div>
              <div v-if="item.row.delivered" class="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                <AppField label="¿Cómo lo entrega?" :name="`close-to-${item.id}`">
                  <AppSelect v-model="item.row.deliveredTo" :options="deliverOptions" placeholder="En mano" />
                </AppField>
              </div>
              <p v-if="item.keptLabel" class="text-caption text-muted-foreground">Le queda <b class="text-foreground tabular-nums">{{ item.keptLabel }}</b> de base en {{ item.isCash ? 'efectivo' : item.name }} para la siguiente caja.</p>
            </div>
            <AppAlert v-if="overDelivered" tone="danger">{{ overDelivered }}</AppAlert>
            <AppAlert v-if="difference" :tone="difference.tone" :title="difference.title">{{ difference.text }}</AppAlert>
            <AppField label="Nota" name="cash-close-note" :required="!!difference && difference.tone !== 'success'" :error="closeError('note')">
              <AppTextarea id="cash-close-note" v-model="closeNote" :rows="2" :maxlength="255" placeholder="Ej.: faltan $ 2.000 de un cambio, los repone mañana" />
            </AppField>
            <AppButtonSave type="submit" label="Liquidar caja" block :loading="closing" :disabled="!canClose" />
          </form>
        </AppCard>

        <template v-else-if="result">
          <AppAlert :tone="result.tone" :title="result.title">{{ result.note }}</AppAlert>
          <AppCard title="Cómo quedó cada cuenta">
            <div class="flex flex-col divide-y divide-border">
              <div v-for="account in result.accounts" :key="account.id" class="flex flex-col gap-1.5 py-2.5">
                <PaymentMethodIdentity :name="account.name" :logo-url="account.logo" :system="account.isCash" />
                <div v-for="line in account.lines" :key="line.label" class="flex justify-between text-body-sm"><span class="text-muted-foreground">{{ line.label }}</span><b class="tabular-nums">{{ line.value }}</b></div>
              </div>
            </div>
          </AppCard>
          <AppButton label="Abrir la siguiente caja" icon="icon-[solar--wallet-money-linear]" block @click="startNext" />
        </template>
      </div>
    </div>

    <AppModal v-model:visible="topUpVisible" title="Recargar base" description="Lo que le das en efectivo y lo que le consignas a sus cuentas. Lo ve en su celular en la próxima sincronización.">
      <form class="flex flex-col gap-4" novalidate @submit.prevent="saveTopUp">
        <AppField label="¿Cuánto y a dónde le llega?" name="cash-top-up" required :error="topUpError('amount') || topUpError('accounts')">
          <div class="flex flex-col gap-2">
            <div v-for="account in topUpAccounts" :key="account.id ?? 'cash'" class="flex items-center gap-3">
              <PaymentMethodIdentity :name="account.name" :logo-url="account.logo" :system="account.isCash" :detail="account.isCash ? 'En mano' : 'Consignación'" class="min-w-0 flex-1" />
              <AppInputMoney :id="`cash-top-up-${account.id ?? 'cash'}`" v-model="account.amount" class="w-40 shrink-0" />
            </div>
            <p v-if="topUpAccounts.length > 1" class="flex justify-between border-t border-border pt-2 text-body-sm"><span class="text-muted-foreground">Recarga total</span><b class="tabular-nums">{{ topUpTotal }}</b></p>
          </div>
        </AppField>
        <AppField label="Para qué" name="cash-top-up-note"><AppTextarea id="cash-top-up-note" v-model="topUpNote" :rows="2" :maxlength="255" placeholder="Opcional · p. ej. para un crédito grande" /></AppField>
        <div class="flex justify-end gap-2">
          <AppButton type="button" label="Cancelar" variant="ghost" @click="topUpVisible = false" />
          <AppButtonSave type="submit" label="Recargar" :loading="toppingUp" :disabled="!canTopUp" />
        </div>
      </form>
    </AppModal>

    <CashOpenModal v-model:visible="openFormVisible" v-model:accounts="openAccounts" v-model:note="openNote" :target="openTarget" :total="openTotal" :saving="opening" :error="openError" @save="saveOpen" />
  </template>
</template>
