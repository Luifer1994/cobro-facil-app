<script setup>
import { computed, onBeforeUnmount, ref, useAttrs, watch } from 'vue'
import Button from 'primevue/button'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  label: { type: [String, Number], default: null },
  icon: { type: String, default: null },
  iconPos: { type: String, default: 'left' },
  severity: { type: String, default: null },
  size: { type: String, default: null },
  to: { type: [String, Object], default: null },
  text: { type: Boolean, default: false },
  outlined: { type: Boolean, default: false },
  rounded: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  fluid: { type: Boolean, default: false },
  lock: { type: Boolean, default: true },
  lockMs: { type: Number, default: 500 },
})

const attrs = useAttrs()
const locked = ref(false)
let timer = null

const isDisabled = computed(() => props.disabled || locked.value || props.loading)
const iconOnly = computed(() => !!props.icon && (props.label === null || props.label === ''))
const forwarded = computed(() => {
  const { onClick: _onClick, ...rest } = attrs
  return rest
})

const release = () => {
  locked.value = false
  if (timer) clearTimeout(timer)
  timer = null
}

watch(() => props.loading, (now, prev) => {
  if (prev && !now) release()
})

onBeforeUnmount(release)

const handleClick = (event) => {
  if (isDisabled.value) {
    event?.preventDefault?.()
    event?.stopPropagation?.()
    return
  }
  const handler = attrs.onClick
  const hasHandler = typeof handler === 'function' || Array.isArray(handler)
  if (props.lock && hasHandler && !props.to) {
    locked.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(release, props.lockMs)
  }
  if (typeof handler === 'function') handler(event)
  else if (Array.isArray(handler)) handler.forEach((fn) => typeof fn === 'function' && fn(event))
}
</script>

<template>
  <Button
    v-bind="forwarded"
    class="app-button"
    :class="{ 'app-button--icon': iconOnly }"
    :as="to ? 'router-link' : undefined"
    :to="to || undefined"
    :label="label == null ? undefined : String(label)"
    :icon="icon || undefined"
    :icon-pos="iconPos"
    :severity="severity || undefined"
    :size="size || undefined"
    :text="text"
    :outlined="outlined"
    :rounded="rounded || iconOnly"
    :loading="loading"
    :disabled="isDisabled"
    :fluid="fluid || undefined"
    @click="handleClick"
  />
</template>

<style scoped>
.app-button { min-height: 2.6rem; padding-inline: 1.05rem; border-radius: var(--r-md); transition: transform 0.15s var(--ease), box-shadow 0.2s var(--ease), background 0.2s var(--ease); }
.app-button:not(:disabled):active { transform: translateY(1px) scale(0.99); }
.app-button.p-button-sm { min-height: 2.2rem; padding-inline: 0.8rem; }
.app-button--icon { width: 2.6rem; min-width: 2.6rem; padding: 0; border-radius: 999px; }
.app-button--icon.p-button-sm { width: 2.2rem; min-width: 2.2rem; min-height: 2.2rem; }
</style>
