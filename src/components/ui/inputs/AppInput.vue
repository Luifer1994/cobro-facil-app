<script setup>
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'

defineOptions({ inheritAttrs: false })
defineProps({
  icon: { type: String, default: '' },
  invalid: { type: Boolean, default: false },
})
</script>

<template>
  <IconField v-if="icon" class="app-input">
    <InputIcon :class="icon" />
    <InputText v-bind="$attrs" fluid :invalid="invalid" />
  </IconField>
  <InputText v-else v-bind="$attrs" class="app-input" fluid :invalid="invalid" />
</template>

<style scoped>
.app-input { width: 100%; }
</style>
