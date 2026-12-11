<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables/ui';
import { AppEmpty, AppLoading } from '@/components/ui/feedback';
import { AppButton } from '@/components/ui/buttons';
import AppPaginator from '@/components/ui/data/AppPaginator.vue';
import AppTable from '@/components/ui/data/AppTable.vue';
import AppInfiniteScroll from '@/components/ui/data/AppInfiniteScroll.vue';
import AppViewToggle from '@/components/ui/data/AppViewToggle.vue';
import AppSortSelect from '@/components/ui/data/AppSortSelect.vue';

// Un mismo listado, dos vistas en cualquier pantalla (`layout`): list | cards.
//  · Escritorio y tablet (≥ md): "Lista" es la tabla; con paginador.
//  · Celular (< md): "Lista" es la lista compacta (NUNCA tabla); con scroll infinito (`@load-more`).
//  · Orden por defecto: más reciente → más antiguo (`sortOptions[0]`).
// Sin slots #card / #list se generan desde `columns` (la primera columna es el título).
// Arriba: #toolbar (buscador, toma el ancho que haya) y #filters (AppSelect size="sm"; en celular
// bajan a una fila con scroll horizontal). Sobre los datos: `summary` y "Limpiar filtros" a la
// izquierda; orden y vista a la derecha. Así un filtro nuevo nunca empuja ni corta al buscador.
const layout = defineModel('layout', { type: String, default: 'list' });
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
    summary: { type: String, default: '' },
    filtered: Boolean,
});
defineEmits(['page-change', 'load-more', 'clear-filters']);

const isMobile = useIsMobile();
// "Lista" es tabla desde md y lista compacta en celular; "Tarjetas" es igual en todas las pantallas.
const active = computed(() => {
    if (layout.value === 'cards') return 'cards';
    return isMobile.value ? 'list' : 'table';
});
const titleCol = computed(() => props.columns[0]);
const restCols = computed(() => props.columns.slice(1).filter((c) => c.header));
</script>

<template>
    <div class="flex min-w-0 flex-col gap-3">
        <div v-if="$slots.toolbar || $slots.filters" class="flex min-w-0 flex-col gap-2 md:flex-row md:items-center">
            <!-- Fila: la búsqueda crece y lo demás (p. ej. la fecha) va a su lado, nunca debajo. -->
            <div v-if="$slots.toolbar" class="flex min-w-0 items-center gap-2 *:min-w-0 md:w-[26rem] md:shrink-0 lg:w-[32rem] [&>*:first-child]:flex-1"><slot name="toolbar" /></div>
            <div v-if="$slots.filters" class="-mx-3 flex min-w-0 gap-2 overflow-x-auto px-3 [scrollbar-width:none] sm:-mx-4 sm:px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
                <slot name="filters" />
            </div>
        </div>

        <div class="flex min-h-8 items-center justify-between gap-2">
            <div class="flex min-w-0 items-center gap-1 text-body-sm text-muted-foreground">
                <span v-if="summary" class="truncate tabular-nums">{{ summary }}</span>
                <AppButton v-if="filtered" variant="ghost" size="sm" label="Limpiar filtros" icon="icon-[solar--close-circle-linear]" class="shrink-0" @click="$emit('clear-filters')" />
            </div>
            <div class="flex shrink-0 items-center gap-2">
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
                <li v-for="item in items" :key="item[dataKey]" class="min-w-0 rounded-xl bg-card p-4 shadow-card">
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

            <AppInfiniteScroll v-if="isMobile" :has-more="hasMore" :loading="fetchingMore" :show-end="items.length > 10" @load-more="$emit('load-more')" />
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
