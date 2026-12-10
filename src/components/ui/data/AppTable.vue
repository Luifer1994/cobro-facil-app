<script setup>
import { AppEmpty, AppSkeleton } from '@/components/ui/display'

defineProps({
  columns: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  rowKey: { type: String, default: 'id' },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
  emptyTitle: { type: String, default: 'No hay registros' },
  emptyText: { type: String, default: '' },
  emptyIcon: { type: String, default: 'pi pi-inbox' },
})
</script>

<template>
  <div class="table">
    <AppEmpty v-if="error" tone="danger" icon="pi pi-exclamation-triangle" title="No pudimos cargar la lista" description="Revisa tu conexión e intenta de nuevo." />
    <table v-else-if="loading || rows.length">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.key" :class="column.align && `is-${column.align}`" :style="column.width && { width: column.width }">
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody v-if="loading">
        <tr v-for="n in 4" :key="n">
          <td v-for="column in columns" :key="column.key" :class="column.align && `is-${column.align}`">
            <AppSkeleton :width="column.align === 'right' ? '3rem' : '70%'" height="0.9rem" />
          </td>
        </tr>
      </tbody>
      <tbody v-else>
        <tr v-for="row in rows" :key="row[rowKey]">
          <td v-for="column in columns" :key="column.key" :class="column.align && `is-${column.align}`" :data-label="column.label">
            <slot :name="column.key" :row="row">{{ row[column.key] }}</slot>
          </td>
        </tr>
      </tbody>
    </table>
    <AppEmpty v-else :icon="emptyIcon" :title="emptyTitle" :description="emptyText">
      <slot name="empty" />
    </AppEmpty>
  </div>
</template>

<style scoped>
.table { width: 100%; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
th {
  padding: 0.7rem 1.1rem;
  text-align: left;
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: var(--surface-2);
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}
td { padding: 0.85rem 1.1rem; border-bottom: 1px solid var(--line); vertical-align: middle; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr { transition: background 0.15s var(--ease); }
tbody tr:hover { background: color-mix(in srgb, var(--brand-soft) 40%, transparent); }
.is-right { text-align: right; }
.is-center { text-align: center; }

@media (max-width: 640px) {
  thead { display: none; }
  table, tbody, tr, td { display: block; width: 100%; }
  tbody tr { padding: 0.85rem 1rem; border-bottom: 1px solid var(--line); }
  tbody tr:last-child { border-bottom: 0; }
  td { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.3rem 0; border: 0; text-align: right; }
  td::before { content: attr(data-label); color: var(--muted); font-size: 0.78rem; font-weight: 600; text-align: left; }
  td[data-label='']::before { content: none; }
  td:first-child { justify-content: flex-start; text-align: left; padding-bottom: 0.55rem; }
  td:first-child::before { content: none; }
}
</style>
