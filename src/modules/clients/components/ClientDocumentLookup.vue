<script setup>
import { AppButton } from '@/components/ui/buttons'
import { AppField } from '@/components/ui/forms'
import { AppInputDocument } from '@/components/ui/inputs'
import { capitalize, documentName } from '@/lib/country'

// Cédula (o el documento del país) + "Buscar": primer paso para registrar un cliente o prestarle. Enter también busca.
defineProps({
  searching: Boolean,
  error: { type: String, default: '' },
  hint: { type: String, default: 'Si ya está registrado, traemos sus datos.' },
})
defineEmits(['search'])
const documentNumber = defineModel({ type: String, default: '' })
</script>

<template>
  <form class="flex flex-col gap-2" novalidate @submit.prevent="$emit('search')">
    <AppField :label="`${capitalize(documentName())} del cliente`" name="client-lookup" :hint="hint" :error="error">
      <div class="flex items-start gap-2">
        <AppInputDocument id="client-lookup" v-model="documentNumber" class="min-w-0 flex-1" autofocus />
        <AppButton type="submit" label="Buscar" icon="icon-[solar--magnifier-linear]" :loading="searching" class="shrink-0" />
      </div>
    </AppField>
  </form>
</template>
