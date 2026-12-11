<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppBadge, AppCard, AppListItem, AppPageHeader } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppHeroCard } from '@/components/ui/cobro'
import { AppField } from '@/components/ui/forms'
import { AppInput } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { CashAccountsList } from '@/modules/cashSessions/components'
import { OwnAccountsCard, PaymentMethodIdentity } from '@/modules/paymentMethods/components'
import { useMyBox } from '@/modules/cashSessions/composables'

const {
  loading, hasBox, closedText, openTo, expensesOther, eyebrow, expected, expectedLabel, negative, heroNote, accounts, others, othersTotal, movements,
  ownAccounts, canEditAccounts, accountFormVisible, accountEditing, accountName, accountNumber, accountHolder, accountError, startAccount, saveAccount, savingAccount,
} = useMyBox()
</script>

<template>
  <AppPageHeader :eyebrow="eyebrow" title="Mi caja" description="Cómo va tu caja con cada cobro, crédito y gasto. La cierra la oficina al liquidar." />

  <AppLoading v-if="loading" variant="cards" :rows="2" />
  <div v-else-if="!hasBox" class="flex flex-col gap-4">
    <AppEmpty title="Tu caja no está abierta" :description="closedText" icon="icon-[solar--safe-square-linear]">
      <AppButton v-if="openTo" label="Abrir mi caja" icon="icon-[solar--safe-square-linear]" :to="openTo" />
    </AppEmpty>
    <OwnAccountsCard :accounts="ownAccounts" :editable="canEditAccounts" class="max-w-xl" @add="startAccount()" @edit="startAccount" />
  </div>

  <div v-else class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
    <div class="flex min-w-0 flex-col gap-4">
      <AppHeroCard label="Respondes por (efectivo y tus cuentas)" :value="expected" :note="heroNote" />
      <AppAlert v-if="negative" tone="warning" title="Sacaste más de lo que tenías en una cuenta">Pide en la oficina que registren la recarga que te dieron.</AppAlert>

      <AppCard title="Lo que tienes en cada cuenta" subtitle="Al liquidar entregas lo que te digan; lo que te quede sigue como tu base.">
        <CashAccountsList :accounts="accounts" :total="expectedLabel" total-label="Total" />
      </AppCard>

      <AppCard title="Te pagaron a cuentas del negocio" subtitle="No pasa por tu mano: no lo entregas tú.">
        <p v-if="!others.length" class="text-body-sm text-muted-foreground">Nada: todo lo recibiste en efectivo o en tus cuentas.</p>
        <ul v-else class="flex flex-col divide-y divide-border">
          <li v-for="method in others" :key="method.id" class="flex items-center justify-between gap-3 py-2.5 text-body-sm">
            <PaymentMethodIdentity :name="method.name" :logo-url="method.logo_url" :detail="method.detail" />
            <b class="shrink-0 tabular-nums">{{ method.value }}</b>
          </li>
        </ul>
        <p v-if="others.length" class="mt-2 flex justify-between text-body-sm"><span class="text-muted-foreground">Total</span><b class="tabular-nums">{{ othersTotal }}</b></p>
        <p v-if="expensesOther" class="mt-2 flex justify-between border-t border-border pt-2 text-body-sm"><span class="text-muted-foreground">Gastos pagados con otros medios</span><b class="tabular-nums">{{ expensesOther }}</b></p>
      </AppCard>
      <OwnAccountsCard :accounts="ownAccounts" :editable="canEditAccounts" @add="startAccount()" @edit="startAccount" />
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

  <AppModal v-model:visible="accountFormVisible" :title="accountEditing ? 'Editar cuenta' : 'Agregar cuenta'" description="Solo tú la ves al cobrar, prestar y gastar. Su saldo hace parte de tu caja.">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="saveAccount">
      <AppField label="Nombre" name="own-account-name" required :error="accountError('name')"><AppInput id="own-account-name" v-model="accountName" placeholder="Ej.: Nequi" :maxlength="60" /></AppField>
      <AppField label="Número" name="own-account-number" :error="accountError('account_number')"><AppInput id="own-account-number" v-model="accountNumber" inputmode="numeric" :maxlength="40" /></AppField>
      <AppField label="A nombre de" name="own-account-holder" :error="accountError('account_holder')"><AppInput id="own-account-holder" v-model="accountHolder" :maxlength="120" /></AppField>
      <div class="flex justify-end gap-2">
        <AppButton type="button" label="Cancelar" variant="ghost" @click="accountFormVisible = false" />
        <AppButton type="submit" label="Guardar" :loading="savingAccount" :disabled="accountName.trim().length < 2" />
      </div>
    </form>
  </AppModal>
</template>
