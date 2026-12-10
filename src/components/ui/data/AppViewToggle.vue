<script setup>
// Vista del listado: siempre dos opciones, en cualquier pantalla.
//  · Lista: tabla desde md, lista compacta en celular (AppDataView decide).
//  · Tarjetas: igual en todas.
const layout = defineModel({ type: String, default: 'list' });
const options = [
    { value: 'list', label: 'Lista', icon: 'icon-[solar--list-linear]' },
    { value: 'cards', label: 'Tarjetas', icon: 'icon-[solar--widget-linear]' },
];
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
