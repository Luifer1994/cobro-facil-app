<script setup>
import { ref } from 'vue';
import { AppButtonIconMore } from '@/components/ui/buttons';

// Menú de acciones de una fila o tarjeta (⋯). items: [{ label, icon, command, danger? }]
defineProps({
    items: { type: Array, required: true },
    label: { type: String, default: 'Más acciones' },
});
const menu = ref(null);
</script>

<template>
    <AppButtonIconMore :label="label" aria-haspopup="true" @click="menu?.toggle($event)" />
    <Menu ref="menu" :model="items" popup :pt="{ root: { class: '!min-w-52 !rounded-lg !p-1.5 !shadow-pop' } }">
        <template #item="{ item, props: itemProps }">
            <a v-bind="itemProps.action" :class="['flex items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm', item.danger && 'text-danger']">
                <span v-if="item.icon" :class="[item.icon, 'size-5']" aria-hidden="true" />
                <span>{{ item.label }}</span>
            </a>
        </template>
    </Menu>
</template>
