<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import { initials } from '@/lib/utils'

const props = defineProps({
  name: { type: String, default: '' },
  size: { type: String, default: 'md' },
})

const HUES = [172, 199, 221, 262, 316, 24, 142]
const label = computed(() => initials(props.name) || '?')
const style = computed(() => {
  const hash = [...props.name].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const hue = HUES[hash % HUES.length]
  return { '--hue': hue }
})
</script>

<template>
  <Avatar class="avatar" :class="`avatar--${size}`" :label="label" shape="circle" :style="style" />
</template>

<style scoped>
.avatar {
  flex: none;
  font-weight: 650;
  letter-spacing: 0.02em;
  color: hsl(var(--hue) 60% 32%);
  background: hsl(var(--hue) 70% 92%);
}
:global(.dark) .avatar { color: hsl(var(--hue) 70% 82%); background: hsl(var(--hue) 35% 20%); }
.avatar--sm { width: 1.9rem; height: 1.9rem; font-size: 0.72rem; }
.avatar--md { width: 2.4rem; height: 2.4rem; font-size: 0.82rem; }
.avatar--lg { width: 3rem; height: 3rem; font-size: 1rem; }
</style>
