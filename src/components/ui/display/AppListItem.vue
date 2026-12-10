<script setup>
import { computed } from 'vue';

// Fila de lista: ícono en disco + título + subtítulo + acción al final.
// Con `to` navega (RouterLink); con `clickable` es un botón con chevron.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    iconTone: { type: String, default: 'muted' }, // muted | accent (esmeralda suave) | danger
    to: { type: [String, Object], default: undefined },
    clickable: Boolean,
});
const tag = computed(() => (props.to ? 'RouterLink' : props.clickable ? 'button' : 'div'));
const tones = { muted: 'bg-muted text-foreground', accent: 'bg-primary-soft text-primary-soft-foreground', danger: 'bg-danger-soft text-danger' };
</script>

<template>
    <component
        :is="tag"
        v-bind="$attrs"
        :to="to"
        :type="tag === 'button' ? 'button' : undefined"
        class="flex min-h-13 w-full min-w-0 items-center gap-3 py-2.5 text-left"
    >
        <slot name="leading">
            <span v-if="icon" :class="['grid size-10 shrink-0 place-items-center rounded-full', tones[iconTone]]">
                <span :class="[icon, 'size-5']" aria-hidden="true" />
            </span>
        </slot>
        <span class="min-w-0 flex-1">
            <span :class="['block truncate text-body-sm font-semibold', iconTone === 'danger' && 'text-danger']">{{ title }}</span>
            <span v-if="subtitle" class="block truncate text-caption text-muted-foreground">{{ subtitle }}</span>
        </span>
        <span v-if="$slots.trail || to || clickable" class="flex shrink-0 items-center gap-2 text-muted-foreground">
            <slot name="trail"><span class="icon-[solar--alt-arrow-right-linear] size-5" aria-hidden="true" /></slot>
        </span>
    </component>
</template>
