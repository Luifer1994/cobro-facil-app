# AppDataView

Un mismo listado con dos vistas en cualquier pantalla: Lista y Tarjetas. · Escritorio y tablet (≥ md): "Lista" es la tabla, con paginador. · Celular (< md): "Lista" es la lista compacta (NUNCA tabla), con scroll infinito (`@load-more`). · Orden por defecto: más reciente → más antiguo (`sortOptions[0]`). Sin slots #card / #list se generan desde `columns` (la primera columna es el título).

**Archivo:** `starter/src/components/ui/data/AppDataView.vue` · **Grupo:** Listados

## Uso

```vue
<AppDataView v-model:layout="layout" :items="data?.items ?? []" :columns="columns" :loading="isPending">
  <template #cell-estado="{ data: c }"><AppLoanStatus :status="c.estado" /></template>
</AppDataView>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `() => []` |  |
| `columns` | Array | `—` |  · obligatorio |
| `sortOptions` | Array | `() => []` |  |
| `pagination` | Object | `null` |  |
| `loading` | Boolean | `false` |  |
| `fetching` | Boolean | `false` |  |
| `hasMore` | Boolean | `false` |  |
| `fetchingMore` | Boolean | `false` |  |
| `dataKey` | String | `'id'` |  |
| `emptyTitle` | String | `'Sin resultados'` |  |
| `emptyDescription` | String | `'Prueba con otros filtros.'` |  |

**Eventos:** `page-change`, `load-more`

**Slots:** `card`, `list`, `toolbar`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDataView } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/data/AppDataView.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables';
import { AppEmpty, AppLoading } from '@/components/ui/feedback';
import AppPaginator from '@/components/ui/data/AppPaginator.vue';
import AppTable from '@/components/ui/data/AppTable.vue';
import AppInfiniteScroll from '@/components/ui/data/AppInfiniteScroll.vue';
import AppViewToggle from '@/components/ui/data/AppViewToggle.vue';
import AppSortSelect from '@/components/ui/data/AppSortSelect.vue';

// Un mismo listado, dos vistas en cualquier pantalla (`layout`): list | cards.
//  · Escritorio y tablet (≥ md): tabla, tarjetas o lista + paginador.
//  · Celular (< md): NUNCA tabla; tarjetas o lista + scroll infinito (`@load-more`).
//  · Orden por defecto: más reciente → más antiguo (`sortOptions[0]`).
// Sin slots #card / #list se generan desde `columns` (la primera columna es el título).
const layout = defineModel('layout', { type: String, default: 'cards' });
const sort = defineModel('sort', { type: Object });
const props = defineProps({
    items: { type: Array, default: () => [] },
    columns: { type: Array, required: true },
    sortOptions: { type: Array, default: () => [] },
    pagination: { type: Object, default: null },
    loading: Boolean,
    fetching: Boolean,
    hasMore: Boolean,
    fetchingMore: Boolean,
    dataKey: { type: String, default: 'id' },
    emptyTitle: { type: String, default: 'Sin resultados' },
    emptyDescription: { type: String, default: 'Prueba con otros filtros.' },
});
defineEmits(['page-change', 'load-more']);

const isMobile = useIsMobile();
const active = computed(() => (isMobile.value && layout.value === 'table' ? 'cards' : layout.value));
const titleCol = computed(() => props.columns[0]);
const restCols = computed(() => props.columns.slice(1).filter((c) => c.header));
</script>

<template>
    <div class="flex min-w-0 flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <slot name="toolbar" />
            <div class="ml-auto flex items-center gap-2">
                <AppSortSelect v-if="sortOptions.length" v-model="sort" :options="sortOptions" />
                <AppViewToggle v-model="layout" />
            </div>
        </div>

        <AppLoading v-if="loading" :variant="active === 'table' ? 'table' : active === 'cards' ? 'cards' : 'list'" />
        <AppEmpty v-else-if="!items.length" icon="icon-[solar--document-text-linear]" :title="emptyTitle" :description="emptyDescription" />

        <template v-else>
            <div v-if="active === 'table'" class="rounded-xl bg-card p-2 shadow-card">
                <AppTable
                    :value="items"
                    :columns="columns"
                    :loading="fetching"
                    :data-key="dataKey"
                    :pagination="pagination"
                    :sort="sort"
                    @update:sort="sort = $event"
                    @page-change="$emit('page-change', $event)"
                >
                    <template v-for="(_, name) in $slots" #[name]="scope"><slot :name="name" v-bind="scope ?? {}" /></template>
                </AppTable>
            </div>

            <ul v-else-if="active === 'cards'" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                <li v-for="item in items" :key="item[dataKey]" class="min-w-0 rounded-xl bg-card p-5 shadow-card">
                    <slot name="card" :item="item">
                        <p class="truncate text-body font-semibold">{{ item[titleCol.field] }}</p>
                        <dl class="mt-3 flex flex-col gap-2">
                            <div v-for="c in restCols" :key="c.field" class="flex items-baseline justify-between gap-3">
                                <dt class="text-caption text-muted-foreground">{{ c.header }}</dt>
                                <dd class="min-w-0 truncate text-body-sm font-medium tabular-nums">
                                    <slot :name="`cell-${c.field}`" :data="item">{{ item[c.field] }}</slot>
                                </dd>
                            </div>
                        </dl>
                    </slot>
                </li>
            </ul>

            <ul v-else class="divide-y divide-border overflow-hidden rounded-xl bg-card shadow-card">
                <li v-for="item in items" :key="item[dataKey]" class="flex min-w-0 items-center justify-between gap-3 px-4 py-3">
                    <slot name="list" :item="item">
                        <span class="min-w-0 truncate text-body-sm font-semibold">{{ item[titleCol.field] }}</span>
                        <span class="shrink-0 text-body-sm text-muted-foreground tabular-nums">
                            <slot :name="`cell-${restCols[0]?.field}`" :data="item">{{ item[restCols[0]?.field] }}</slot>
                        </span>
                    </slot>
                </li>
            </ul>

            <AppInfiniteScroll v-if="isMobile" :has-more="hasMore" :loading="fetchingMore" @load-more="$emit('load-more')" />
            <AppPaginator
                v-else-if="pagination && active !== 'table'"
                :page="pagination.page"
                :limit="pagination.limit"
                :total="pagination.total"
                @update:page="$emit('page-change', $event)"
            />
        </template>
    </div>
</template>
```
