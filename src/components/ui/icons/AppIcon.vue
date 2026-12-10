<script setup>
import { computed } from 'vue';
import { icons } from '@/components/ui/icons/icons';

// Ícono por NOMBRE semántico (<AppIcon name="save" />) o por clase Solar directa en `icon`.
// Decorativo por defecto (aria-hidden); con `label` se anuncia.
const props = defineProps({
    name: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    size: { type: String, default: 'md' }, // sm 16 · md 20 · lg 24 · xl 32
    label: { type: String, default: undefined },
});
const sizes = { sm: 'size-4', md: 'size-5', lg: 'size-6', xl: 'size-8' };
const cls = computed(() => props.icon ?? icons[props.name] ?? icons.info);
</script>

<template>
    <span :class="[cls, sizes[size], 'inline-block shrink-0']" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'" />
</template>
