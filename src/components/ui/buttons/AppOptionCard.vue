<script setup>
import { AppAvatar } from '@/components/ui/display'

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: '' },
  avatar: { type: String, default: '' },
})
defineEmits(['select'])
</script>

<template>
  <button type="button" class="option" @click="$emit('select')">
    <AppAvatar v-if="avatar" :name="avatar" />
    <span v-else-if="icon" class="option__icon"><i :class="icon" aria-hidden="true" /></span>
    <span class="option__text">
      <span class="option__title">{{ title }}</span>
      <span v-if="description" class="option__description">{{ description }}</span>
    </span>
    <i class="pi pi-angle-right option__chevron" aria-hidden="true" />
  </button>
</template>

<style scoped>
.option {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: var(--surface);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s var(--ease), background 0.2s var(--ease), transform 0.15s var(--ease);
}
.option:hover { border-color: color-mix(in srgb, var(--brand) 45%, var(--line)); background: color-mix(in srgb, var(--brand-soft) 45%, var(--surface)); }
.option:active { transform: scale(0.995); }
.option__icon { display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 12px; background: var(--brand-soft); color: var(--brand); }
.option__text { display: grid; flex: 1; min-width: 0; }
.option__title { font-weight: 600; }
.option__description { color: var(--muted); font-size: 0.85rem; }
.option__chevron { color: var(--subtle); }
</style>
