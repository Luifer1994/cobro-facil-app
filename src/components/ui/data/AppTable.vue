<script setup>
// Tabla sobre DataTable + Column. Solo ≥ md (en celular AppDataView pasa a tarjetas/lista).
// columns: [{ field, header, sortable?, align?, hideMd? }] · slots por celda: #cell-<field>="{ data }"
// pagination: { page, limit, total } → paginador dentro de la tabla. sort: { field, order }.
import { computed } from 'vue';
import AppPaginator from '@/components/ui/data/AppPaginator.vue';

defineOptions({ inheritAttrs: false });
const props = defineProps({
    value: { type: Array, default: () => [] },
    columns: { type: Array, required: true },
    loading: Boolean,
    dataKey: { type: String, default: 'id' },
    pagination: { type: Object, default: null },
    sort: { type: Object, default: null },
    // Con `clickable` la fila entera se puede tocar (cursor de mano y resaltada al pasar). Una función decide fila por fila.
    clickable: { type: [Boolean, Function], default: false },
});
const emit = defineEmits(['update:sort', 'page-change', 'row-click']);

const sortOrder = computed(() => (props.sort?.order === 'asc' ? 1 : props.sort?.order === 'desc' ? -1 : 0));
// Column de PrimeVue solo acepta texto en headerClass (un arreglo da aviso de tipo en consola).
const headerClass = (col) => (col.hideMd ? 'hidden lg:table-cell text-caption font-semibold' : 'text-caption font-semibold');
const onSort = (event) => emit('update:sort', { field: event.sortField, order: event.sortOrder === 1 ? 'asc' : 'desc' });
</script>

<template>
    <div class="min-w-0 overflow-x-auto">
        <DataTable
            v-bind="$attrs"
            :value="value"
            :data-key="dataKey"
            :loading="loading"
            lazy
            :sort-field="sort?.field"
            :sort-order="sortOrder"
            removable-sort
            :class="['min-w-[640px] text-body-sm']"
            :row-class="(row) => ((typeof clickable === 'function' ? clickable(row) : clickable) ? 'cursor-pointer [&:hover>td]:!bg-muted/60' : '')"
            @sort="onSort"
            @row-click="emit('row-click', $event.data, $event.originalEvent)"
        >
            <Column
                v-for="col in columns"
                :key="col.field"
                :field="col.field"
                :header="col.header"
                :sortable="col.sortable"
                :class="[col.hideMd && 'hidden lg:table-cell', col.align === 'right' && 'text-right']"
                :header-class="headerClass(col)"
            >
                <template #body="{ data }">
                    <slot :name="`cell-${col.field}`" :data="data">{{ data[col.field] }}</slot>
                </template>
            </Column>
            <template #empty><p class="py-8 text-center text-muted-foreground">No hay registros para mostrar.</p></template>
        </DataTable>
        <AppPaginator
            v-if="pagination"
            class="mt-2"
            :page="pagination.page"
            :limit="pagination.limit"
            :total="pagination.total"
            @update:page="emit('page-change', $event)"
        />
    </div>
</template>
