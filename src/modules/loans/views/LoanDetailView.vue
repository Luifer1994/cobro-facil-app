<script setup>
import { AppButton, AppButtonApprove, AppButtonCollect, AppButtonIcon, AppButtonReject, AppButtonRenew } from '@/components/ui/buttons'
import { AppHeroCard, AppInstallments, AppLoanStatus, AppScore } from '@/components/ui/cobro'
import { AppBadge, AppCard, AppKeyValue, AppPageHeader, AppProgress, AppTimeline } from '@/components/ui/display'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppField } from '@/components/ui/forms'
import { AppTextarea } from '@/components/ui/inputs'
import { AppActionsMenu, AppModal } from '@/components/ui/overlays'
import { ClientIdentity } from '@/modules/clients/components'
import { useLoanDetail } from '@/modules/loans/composables'

const {
  loading, notFound, loan, eyebrow, hero, installments, today, plan, planSummary, catchUpNote, selectedNumber, selectedInstallment, selectInstallment, closeInstallment,
  statementTo, moreActions, clientScore, conditions, timeline, clientTo, renewedFromTo, renewalTo,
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
      <AppActionsMenu v-if="moreActions.length" :items="moreActions" label="Más" />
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

    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div class="flex min-w-0 flex-col gap-4">
        <AppHeroCard label="Saldo por pagar" :value="hero.balance" :note="hero.note" :split="hero.split">
          <AppProgress :value="hero.progress" label="Avance del crédito" class="h-2" />
          <div class="flex items-center justify-between gap-3 text-sm text-hero-muted">
            <span>{{ hero.endLabel }}</span>
            <AppLoanStatus :status="loan.state" />
          </div>
        </AppHeroCard>

        <AppCard v-if="installments.length" title="Cuotas" subtitle="Toca una para ver cuánto pagó y con qué pagos.">
          <AppInstallments :cuotas="installments" :today="today" :selected="selectedNumber" @select="selectInstallment" />
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="-translate-y-1 opacity-0"
            leave-active-class="transition duration-150 ease-in"
            leave-to-class="-translate-y-1 opacity-0"
            mode="out-in"
          >
            <div v-if="selectedInstallment" :key="selectedNumber" class="mt-3 rounded-xl bg-muted/70 p-3" aria-live="polite">
              <div class="flex items-start gap-3">
                <div class="flex min-w-0 flex-1 flex-col">
                  <b class="text-body-sm">{{ selectedInstallment.title }}</b>
                  <span class="text-caption text-muted-foreground">{{ selectedInstallment.subtitle }}</span>
                </div>
                <AppBadge :label="selectedInstallment.state.label" :tone="selectedInstallment.state.tone" />
                <AppButtonIcon icon="icon-[solar--close-circle-linear]" label="Cerrar" variant="ghost" size="sm" @click="closeInstallment" />
              </div>
              <dl class="mt-2 grid grid-cols-3 gap-2">
                <div v-for="figure in selectedInstallment.figures" :key="figure.label" :class="['flex flex-col rounded-lg px-3 py-2', figure.strong ? 'bg-foreground text-background' : 'bg-card']">
                  <dt :class="['text-caption', figure.strong ? 'opacity-75' : 'text-muted-foreground']">{{ figure.label }}</dt>
                  <dd :class="['font-semibold tabular-nums', figure.danger && 'text-danger']">{{ figure.value }}</dd>
                </div>
              </dl>
              <p v-if="selectedInstallment.note" class="mt-2 flex gap-1.5 text-caption">
                <span class="icon-[solar--info-circle-linear] mt-px size-4 shrink-0 text-muted-foreground" aria-hidden="true" />{{ selectedInstallment.note }}
              </p>
              <ul v-if="selectedInstallment.payments.length" class="mt-2 flex flex-col divide-y divide-border">
                <li v-for="payment in selectedInstallment.payments" :key="payment.id" class="flex items-center gap-3 py-2">
                  <span class="flex min-w-0 flex-1 flex-col">
                    <b class="text-body-sm tabular-nums">{{ payment.amount }}</b>
                    <span class="truncate text-caption text-muted-foreground">{{ payment.meta }}</span>
                  </span>
                  <AppButton v-if="payment.to" label="Recibo" variant="ghost" size="sm" :to="payment.to" />
                </li>
              </ul>
              <p v-else class="mt-2 text-caption text-muted-foreground">Aún no tiene pagos.</p>
            </div>
          </Transition>
        </AppCard>

        <!-- El plan de pagos completo: lo que se le puede mandar al cliente. -->
        <AppCard v-if="plan.length" title="Plan de pagos">
          <template #actions>
            <AppButton v-if="statementTo" label="Enviar al cliente" icon="icon-[solar--plain-linear]" variant="ghost" size="sm" as="a" :href="statementTo" target="_blank" rel="noopener" />
          </template>
          <AppAlert v-if="catchUpNote" :tone="catchUpNote.tone" :title="catchUpNote.title" class="mb-3">{{ catchUpNote.text }}</AppAlert>
          <div class="mb-3 flex flex-wrap gap-2">
            <AppBadge v-for="item in planSummary" :key="item.label" :label="`${item.label} · ${item.value}`" :tone="item.tone" />
          </div>
          <div class="-mx-4 max-h-96 overflow-auto md:-mx-5">
            <table class="w-full text-body-sm tabular-nums">
              <thead class="sticky top-0 z-10 bg-card text-left text-caption text-muted-foreground">
                <tr>
                  <th class="py-2 pl-4 pr-2 font-medium md:pl-5">#</th>
                  <th class="px-2 py-2 font-medium">Fecha</th>
                  <th class="px-2 py-2 text-right font-medium">Valor</th>
                  <th class="hidden px-2 py-2 text-right font-medium sm:table-cell">Pagado</th>
                  <th class="hidden px-2 py-2 text-right font-medium sm:table-cell">Falta</th>
                  <th class="py-2 pl-2 pr-4 text-right font-medium md:pr-5">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr v-for="row in plan" :key="row.n" :class="[row.current && 'bg-accent-soft/40', selectedNumber === row.n && 'bg-muted']">
                  <td class="py-2 pl-4 pr-2 font-semibold md:pl-5">{{ row.n }}</td>
                  <td class="whitespace-nowrap px-2 py-2">{{ row.date }}</td>
                  <td class="px-2 py-2 text-right">{{ row.amount }}</td>
                  <td class="hidden px-2 py-2 text-right sm:table-cell">{{ row.paid }}</td>
                  <td class="hidden px-2 py-2 text-right sm:table-cell">{{ row.missing }}</td>
                  <td class="py-2 pl-2 pr-4 text-right md:pr-5"><AppBadge :label="row.state.label" :tone="row.state.tone" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>

        <AppCard title="Historia">
          <AppTimeline :items="timeline" />
        </AppCard>
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <AppCard title="Cliente">
          <ClientIdentity :name="loan.client?.name ?? ''" :photo="loan.client?.photo_url" :detail="loan.client?.address || 'Sin dirección'" :to="clientTo" />
          <div v-if="clientScore" class="mt-3 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
            <AppScore v-if="clientScore.score" :value="clientScore.score" />
            <span class="flex min-w-0 flex-col">
              <b class="text-body-sm">{{ clientScore.label }}</b>
              <span class="text-caption text-muted-foreground">{{ clientScore.text }}</span>
            </span>
          </div>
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
