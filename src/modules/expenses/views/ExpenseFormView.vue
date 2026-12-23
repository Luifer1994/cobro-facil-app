<script setup>
import { AppButtonCancel, AppButtonSave } from '@/components/ui/buttons'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppPhotoUpload, AppTextarea } from '@/components/ui/inputs'
import { ExpenseCategoryPicker } from '@/modules/expenses/components'
import { PaymentMethodSplit } from '@/modules/paymentMethods/components'
import { useExpenseForm } from '@/modules/expenses/composables'

const {
  loading, empty, options, categoryId, amount, amountHint, photoRequired, evidence, note, blocker, capBlocker, error, canSave, saving, save, cancel,
  methodId, methods, parts, canAddPart, addPart, removePart, partOptions, mainLabel, addAccountTo,
} = useExpenseForm()
</script>

<template>
  <AppPageHeader title="Registrar gasto" description="Se descuenta de lo que entregas en la liquidación." />

  <AppLoading v-if="loading" variant="cards" :rows="2" />

  <AppEmpty v-else-if="empty" icon="icon-[solar--gas-station-linear]" title="Sin categorías de gasto" description="Pide a la oficina que active las categorías (gasolina, comida…)." />

  <!-- Celular: una columna. Escritorio: el gasto a la izquierda y la foto con guardar a la derecha. -->
  <form v-else class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start" novalidate @submit.prevent="save">
    <AppCard>
      <div class="flex flex-col gap-5">
        <AppField label="¿En qué gastaste?" name="expense-category" required :error="error('expense_category_id')">
          <ExpenseCategoryPicker v-model="categoryId" :options="options" />
        </AppField>
        <div class="grid gap-4 md:grid-cols-2">
          <AppField label="Valor" name="expense-amount" required :hint="amountHint" :error="capBlocker || error('amount')">
            <AppInputMoney id="expense-amount" v-model="amount" :invalid="!!capBlocker || !!error('amount')" />
          </AppField>
          <AppField label="Nota" name="expense-note">
            <AppTextarea id="expense-note" v-model="note" :maxlength="255" :rows="2" placeholder="Opcional · p. ej. tanqueo para la ruta" />
          </AppField>
        </div>
        <AppField label="¿Con qué pagaste?" name="expense-method" hint="Solo lo pagado en efectivo sale de tu caja.">
          <PaymentMethodSplit
            v-model="methodId"
            v-model:parts="parts"
            name="expense-method"
            :methods="methods"
            :part-options="partOptions"
            :main-label="mainLabel"
            :can-add-part="canAddPart"
            add-label="Pagué con dos medios"
            :add-account-to="addAccountTo"
            :error="blocker && !capBlocker ? blocker : error('payments')"
            @add="addPart"
            @remove="removePart"
          />
        </AppField>
      </div>
    </AppCard>

    <div class="flex flex-col gap-4 lg:sticky lg:top-20">
      <AppCard>
        <AppField :label="photoRequired ? 'Foto del recibo' : 'Foto del recibo (opcional)'" name="expense-photo" :required="photoRequired" :error="error('evidence')">
          <AppPhotoUpload v-model="evidence" title="Foto o galería" hint="Toma la foto o elígela · hasta 6 MB" accept="image/png,image/jpeg,image/webp" :invalid="!!error('evidence')" class="w-full max-w-72 self-center lg:max-w-none" />
        </AppField>
      </AppCard>
      <AppAlert tone="info">Se guarda en el celular y sube solo, aunque no haya señal.</AppAlert>
      <div class="flex gap-2">
        <AppButtonCancel type="button" @click="cancel" />
        <AppButtonSave type="submit" label="Guardar gasto" block :loading="saving" :disabled="!canSave" />
      </div>
    </div>
  </form>
</template>
