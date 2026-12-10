<script setup>
import Password from 'primevue/password'

defineOptions({ inheritAttrs: false })
defineProps({
  invalid: { type: Boolean, default: false },
  feedback: { type: Boolean, default: false },
  toggleMask: { type: Boolean, default: true },
})
</script>

<template>
  <Password v-bind="$attrs" fluid :invalid="invalid" :feedback="feedback" :toggle-mask="toggleMask" />
</template>
