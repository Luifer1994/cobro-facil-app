<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables/ui';

// Vista del listado: tabla (solo ≥ md) · tarjetas · lista.
const layout = defineModel({ type: String, default: 'cards' });
const isMobile = useIsMobile();
const options = computed(() =>
    [
        { value: 'table', label: 'Tabla', icon: 'icon-[solar--list-linear]' },
        { value: 'cards', label: 'Tarjetas', icon: 'icon-[solar--widget-linear]' },
        { value: 'list', label: 'Lista', icon: 'icon-[solar--hamburger-menu-linear]' },
    ].filter((o) => !(isMobile.value && o.value === 'table')),
);
</script>

<template>
    <div class="inline-flex gap-1 rounded-full bg-muted p-1" role="radiogroup" aria-label="Vista">
        <button
            v-for="option in options"
            :key="option.value"
            v-tooltip.bottom="option.label"
            type="button"
            role="radio"
            :aria-checked="layout === option.value"
            :aria-label="option.label"
            :class="['grid size-8 place-items-center rounded-full', layout === option.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground']"
            @click="layout = option.value"
        >
            <span :class="[option.icon, 'size-4']" aria-hidden="true" />
        </button>
    </div>
</template>
