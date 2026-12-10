<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, default: 'Cobro Fácil' },
  caption: { type: String, default: '' },
  showName: { type: Boolean, default: true },
  size: { type: String, default: 'md' },
})

const initial = computed(() => (props.name.trim().charAt(0) || '·').toUpperCase())
</script>

<template>
  <span class="logo" :class="`logo--${size}`">
    <span class="logo__mark" aria-hidden="true">{{ initial }}</span>
    <span v-if="showName" class="logo__text">
      <span class="logo__name">{{ name }}</span>
      <span v-if="caption" class="logo__caption">{{ caption }}</span>
    </span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 0.7rem; min-width: 0; }
.logo__mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 11px;
  color: #fff;
  font-weight: 750;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #14b8a6, #0f766e);
  box-shadow: 0 10px 24px -12px rgba(13, 148, 136, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.logo__text { display: grid; min-width: 0; line-height: 1.2; }
.logo__name { font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.logo__caption { color: var(--muted); font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.logo--lg .logo__mark { width: 3rem; height: 3rem; border-radius: 15px; font-size: 1.35rem; }
.logo--lg .logo__name { font-size: 1.15rem; }
</style>
