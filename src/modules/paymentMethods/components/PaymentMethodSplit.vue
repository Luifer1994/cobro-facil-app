<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppPayMethod } from '@/components/ui/cobro'
import { AppField } from '@/components/ui/forms'
import { AppInputMoney, AppSelect } from '@/components/ui/inputs'
import { country } from '@/lib/country'

// Con qué se pagó, en un cobro o en un gasto: el medio principal y, si hace falta, otras partes en otros medios (efectivo
// + Nequi…). El principal se lleva lo que falta del total. Se usa con useMethodSplitForm (paymentMethods/composables).
defineProps({
  name: { type: String, default: 'payment-method' },
  methods: { type: Array, default: () => [] },
  partOptions: { type: Function, required: true },
  mainLabel: { type: String, default: '' },
  canAddPart: Boolean,
  addLabel: { type: String, default: 'Pagó con dos medios' },
  error: { type: String, default: '' },
  // Si se da, un enlace para agregar su propia cuenta (su Nequi) cuando no tiene ninguna.
  addAccountTo: { type: Object, default: null },
})
defineEmits(['add', 'remove'])
const methodId = defineModel({ type: String, default: '' })
const parts = defineModel('parts', { type: Array, default: () => [] })
</script>

<template>
  <div class="flex flex-col gap-3">
    <AppField :name="name" :error="error">
      <AppPayMethod v-model="methodId" :methods="methods" />
    </AppField>
    <p v-if="mainLabel" class="text-body-sm font-semibold">{{ mainLabel }}</p>
    <div v-for="part in parts" :key="part.key" class="flex flex-wrap items-end gap-2 rounded-xl border border-dashed border-border p-2.5">
      <AppField label="Otro medio" :name="`${name}-part-${part.key}`" class="min-w-36 flex-1">
        <AppSelect v-model="part.methodId" :options="partOptions(part)" />
      </AppField>
      <AppField label="Valor" :name="`${name}-part-amount-${part.key}`" class="min-w-36 flex-1">
        <AppInputMoney :id="`${name}-part-amount-${part.key}`" v-model="part.amount" />
      </AppField>
      <AppButton label="Quitar" variant="ghost" size="sm" icon="icon-[solar--trash-bin-minimalistic-linear]" @click="$emit('remove', part.key)" />
    </div>
    <div class="flex flex-wrap gap-2">
      <AppButton v-if="canAddPart" :label="parts.length ? 'Agregar otro medio' : addLabel" variant="ghost" size="sm" icon="icon-[solar--add-circle-linear]" @click="$emit('add')" />
      <AppButton v-if="addAccountTo" :label="`Agregar mi cuenta (mi ${country().wallet}…)`" variant="ghost" size="sm" icon="icon-[solar--card-2-linear]" :to="addAccountTo" />
    </div>
  </div>
</template>
