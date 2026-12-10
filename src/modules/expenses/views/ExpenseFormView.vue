<script setup>
import { AppButtonCancel, AppButtonSave } from '@/components/ui/buttons'
import { AppAlert, AppEmpty, AppLoading } from '@/components/ui/feedback'
import { AppCard, AppPageHeader } from '@/components/ui/display'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppPhotoUpload, AppTextarea } from '@/components/ui/inputs'
import { ExpenseCategoryPicker } from '@/modules/expenses/components'
import { useExpenseForm } from '@/modules/expenses/composables'

const {
  loading, empty, options, categoryId, amount, amountHint, photoRequired, evidence, note, blocker, error, canSave, saving, save, cancel,
} = useExpenseForm()
</script>

<template>
  <div class="mx-auto flex w-full max-w-xl flex-col gap-4">
    <AppPageHeader title="Registrar gasto" description="Se descuenta de lo que entregas en la liquidación." />

    <AppLoading v-if="loading" variant="cards" :rows="2" />

    <AppEmpty v-else-if="empty" icon="icon-[solar--gas-station-linear]" title="Sin categorías de gasto" description="Pide a la oficina que active las categorías (gasolina, comida…)." />

    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="save">
      <AppCard>
        <div class="flex flex-col gap-4">
          <AppField label="¿En qué gastaste?" name="expense-category" required :error="error('expense_category_id')">
            <ExpenseCategoryPicker v-model="categoryId" :options="options" />
          </AppField>
          <AppField label="Valor" name="expense-amount" required :hint="amountHint" :error="blocker || error('amount')">
            <AppInputMoney id="expense-amount" v-model="amount" :invalid="!!blocker || !!error('amount')" />
          </AppField>
          <AppField :label="photoRequired ? 'Foto del recibo' : 'Foto del recibo (opcional)'" name="expense-photo" :required="photoRequired" :error="error('evidence')">
            <AppPhotoUpload v-model="evidence" title="Tomar foto" hint="Hasta 6 MB" accept="image/png,image/jpeg,image/webp" capture="environment" :invalid="!!error('evidence')" class="max-w-48" />
          </AppField>
          <AppField label="Nota" name="expense-note">
            <AppTextarea id="expense-note" v-model="note" :maxlength="255" :rows="2" placeholder="Opcional · p. ej. tanqueo para la ruta" />
          </AppField>
        </div>
      </AppCard>
      <AppAlert tone="info">Se guarda en el celular y sube solo, aunque no haya señal.</AppAlert>
      <div class="flex gap-2">
        <AppButtonCancel type="button" @click="cancel" />
        <AppButtonSave type="submit" label="Guardar gasto" block :loading="saving" :disabled="!canSave" />
      </div>
    </form>
  </div>
</template>
