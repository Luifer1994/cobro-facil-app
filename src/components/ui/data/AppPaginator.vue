<script setup>
import { computed } from 'vue'
import { AppButton } from '@/components/ui/buttons'

const props = defineProps({
  page: { type: Number, default: 1 },
  lastPage: { type: Number, default: 1 },
  perPage: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
})
defineEmits(['prev', 'next'])

const range = computed(() => {
  if (!props.total) return ''
  const from = (props.page - 1) * props.perPage + 1
  const to = Math.min(props.page * props.perPage, props.total)
  return `${from}–${to} de ${props.total}`
})
</script>

<template>
  <nav v-if="total" class="pager" aria-label="Paginación">
    <span class="pager__range">{{ range }}</span>
    <span class="pager__actions">
      <AppButton icon="pi pi-chevron-left" text size="small" aria-label="Página anterior" :disabled="page <= 1" @click="$emit('prev')" />
      <span class="pager__page">{{ page }} / {{ lastPage }}</span>
      <AppButton icon="pi pi-chevron-right" text size="small" aria-label="Página siguiente" :disabled="page >= lastPage" @click="$emit('next')" />
    </span>
  </nav>
</template>

<style scoped>
.pager { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.65rem 1rem; border-top: 1px solid var(--line); color: var(--muted); font-size: 0.85rem; }
.pager__range { font-variant-numeric: tabular-nums; }
.pager__actions { display: flex; align-items: center; gap: 0.35rem; }
.pager__page { min-width: 3.5rem; text-align: center; font-variant-numeric: tabular-nums; }
</style>
