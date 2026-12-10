<script setup>
import { computed, useAttrs } from 'vue'
import Select from 'primevue/select'

defineOptions({ inheritAttrs: false })

const attrs = useAttrs()
const showClear = computed(() => attrs.showClear ?? attrs['show-clear'] ?? false)
const forwarded = computed(() => {
  const { showClear: _showClear, 'show-clear': _kebab, ...rest } = attrs
  return rest
})
</script>

<template>
  <Select v-bind="forwarded" fluid :show-clear="showClear">
    <template v-for="(_, name) in $slots" :key="name" #[name]="scope">
      <slot :name="name" v-bind="scope || {}" />
    </template>
  </Select>
</template>
