<script setup>
import { computed } from 'vue';
import { useUiStore } from '@/store';
import { country } from '@/lib/country';
import { money, moneyShort } from '@/lib/format';

// Cifra en la moneda del negocio ($ 12.500). Respeta el "ojo" global (uiStore.hideAmounts).
// size: sm | md | lg | display · short: forma corta ($48,2 M) · sign: +/− según el valor.
const props = defineProps({
    value: { type: Number, default: 0 },
    size: { type: String, default: 'md' },
    short: Boolean,
    sign: Boolean,
    alwaysVisible: Boolean,
});
const ui = useUiStore();
const sizes = { sm: 'text-body-sm', md: 'text-body', lg: 'text-heading-md', display: 'font-display text-display-md font-semibold' };
const hidden = computed(() => ui.hideAmounts && !props.alwaysVisible);
const text = computed(() => {
    const base = (props.short ? moneyShort : money)(Math.abs(props.value));
    if (!props.sign || props.value === 0) return props.value < 0 ? `−${base}` : base;
    return `${props.value > 0 ? '+' : '−'}${base}`;
});
</script>

<template>
    <span :class="['tabular-nums whitespace-nowrap', sizes[size]]">
        <template v-if="hidden"><span aria-hidden="true">{{ country().money.symbol }} ••••••</span><span class="sr-only">Cifra oculta</span></template>
        <template v-else>{{ text }}</template>
    </span>
</template>
