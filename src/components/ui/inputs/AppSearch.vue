<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue'

defineOptions({ inheritAttrs: false })
defineProps({
  placeholder: { type: String, default: 'Buscar' },
})
</script>

<template>
  <AppInput v-bind="$attrs" icon="pi pi-search" type="search" autocomplete="off" :placeholder="placeholder" />
</template>
