<script setup>
import { AppButton, AppButtonApprove, AppButtonCollect, AppButtonReject, AppButtonRenew } from '@/components/ui/buttons'
import { AppHeroCard, AppInstallments, AppLoanStatus } from '@/components/ui/cobro'
import { AppCard, AppKeyValue, AppPageHeader, AppProgress, AppTimeline } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppTextarea } from '@/components/ui/inputs'
import { AppModal } from '@/components/ui/overlays'
import { ClientIdentity } from '@/modules/clients/components'
import { useLoanDetail } from '@/modules/loans/composables'

const {
  loading, notFound, loan, eyebrow, hero, installments, today, conditions, timeline, clientTo, renewedFromTo, renewalTo,
  canRenew, renewTo, canCollect, collectTo, canReview, reviewOffline, syncNote, approveLoan, approving, rejectOpen, rejectReason, rejectError, openReject, closeReject, submitReject, rejecting,
} = useLoanDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este crédito" description="Puede que sea de una ruta en la que no trabajas." />

  <template v-else>
    <AppPageHeader :eyebrow="eyebrow" :title="loan.client?.name ?? loan.code">
      <AppButtonRenew v-if="canRenew" :to="renewTo" variant="outline" />
      <AppButtonCollect v-if="canCollect" :to="collectTo" />
      <template v-if="canReview && !reviewOffline">
        <AppButtonReject @click="openReject" />
        <AppButtonApprove :loading="approving" @click="approveLoan" />
      </template>
    </AppPageHeader>

    <AppAlert v-if="syncNote" :tone="loan._sync === 'review' ? 'danger' : 'warning'" :title="loan._sync === 'review' ? 'Para revisar' : 'Sin subir'" class="mt-4">{{ syncNote }}</AppAlert>
    <AppAlert v-if="canReview && reviewOffline" tone="info" title="Aprobar necesita señal" class="mt-4">Se decide con lo último del servidor: conéctate para aprobar o rechazar.</AppAlert>

    <AppAlert v-if="loan.status === 'pending'" tone="warning" title="Por aprobar" class="mt-4">
      Pasa el tope por préstamo de quien lo pidió. No entregues el dinero hasta que lo aprueben.
    </AppAlert>
    <AppAlert v-else-if="loan.status === 'rejected'" tone="danger" title="Rechazado" class="mt-4">"{{ loan.rejection_reason }}"</AppAlert>
    <AppAlert v-else-if="loan.status === 'renewed' && renewalTo" tone="info" title="Renovado" class="mt-4">
      El saldo pasó al crédito {{ loan.renewal.code }}.
      <template #action><AppButton label="Ver el crédito nuevo" size="sm" variant="ghost" :to="renewalTo" /></template>
    </AppAlert>

    <div class="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div class="flex flex-col gap-4">
        <AppHeroCard label="Saldo por pagar" :value="hero.balance" :note="hero.note" :split="hero.split">
          <AppProgress :value="hero.progress" label="Avance del crédito" class="h-2" />
          <div class="flex items-center justify-between gap-3 text-sm text-hero-muted">
            <span>{{ hero.endLabel }}</span>
            <AppLoanStatus :status="loan.state" />
          </div>
        </AppHeroCard>

        <AppCard title="Cuotas" subtitle="Pagada, abonada, vencida y la de hoy con borde.">
          <AppInstallments :cuotas="installments" :today="today" />
        </AppCard>

        <AppCard title="Historia">
          <AppTimeline :items="timeline" />
        </AppCard>
      </div>

      <div class="flex flex-col gap-4">
        <AppCard title="Cliente">
          <ClientIdentity :name="loan.client?.name ?? ''" :photo="loan.client?.photo_url" :detail="loan.client?.address || 'Sin dirección'" :to="clientTo" />
        </AppCard>
        <AppCard title="Condiciones">
          <AppKeyValue :items="conditions" />
          <AppButton v-if="renewedFromTo" :label="`Viene de renovar ${loan.renewed_from.code}`" variant="ghost" size="sm" :to="renewedFromTo" class="mt-2" />
        </AppCard>
      </div>
    </div>

    <AppModal v-model:visible="rejectOpen" title="Rechazar crédito" description="Queda guardado con el motivo; no se borra.">
      <form class="flex flex-col gap-4" novalidate @submit.prevent="submitReject">
        <AppField label="Motivo" name="loan-reject-reason" required :error="rejectError">
          <AppTextarea id="loan-reject-reason" v-model="rejectReason" :maxlength="255" placeholder="Debe en otra ruta, no tiene cómo pagar…" />
        </AppField>
        <div class="flex justify-end gap-2">
          <AppButton type="button" label="Cancelar" variant="ghost" @click="closeReject" />
          <AppButtonReject type="submit" :loading="rejecting" />
        </div>
      </form>
    </AppModal>
  </template>
</template>
