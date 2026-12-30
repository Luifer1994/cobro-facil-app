<script setup>
import { computed, ref, watch } from 'vue';
import { country } from '@/lib/country';
import { decimalSign, money, moneyInputText, pressMoneyKey } from '@/lib/format';

// Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000; en centavos donde se usan).
const model = defineModel({ type: Number, default: 0 });
defineProps({ quick: { type: Array, default: () => [] } }); // [{ label: 'Lo de hoy', value: 50000 }]
const withCents = computed(() => country().money.decimals > 0);
// Con centavos, el "000" deja su lugar al signo decimal.
const keys = computed(() => ['1', '2', '3', '4', '5', '6', '7', '8', '9', withCents.value ? 'decimal' : '000', '0', 'del']);
const LABELS = { del: 'Borrar', decimal: 'Decimales' };

// Lo que va escrito: "12." todavía no cambia el valor. Si el valor llega de afuera (un atajo), se vuelve a armar.
const typed = ref('');
watch(model, (value) => {
    if (withCents.value && pressMoneyKey(typed.value, '').value !== (value || null)) typed.value = value ? moneyInputText(value) : '';
}, { immediate: true });
const label = computed(() => (withCents.value && typed.value ? `${country().money.symbol}\u00a0${typed.value}` : money(model.value)));

const press = (k) => {
    if (withCents.value) {
        const next = pressMoneyKey(typed.value, k, { max: 999999999 });
        typed.value = next.text;
        model.value = next.value ?? 0;
        return;
    }
    const s = String(model.value || '');
    const next = k === 'del' ? s.slice(0, -1) : (s + k).replace(/^0+/, '');
    model.value = Number(next.slice(0, 9) || 0);
};
</script>

<template>
    <div class="flex flex-col gap-3">
        <p class="text-center font-display text-[44px] font-bold leading-none tabular-nums tracking-tight" aria-live="polite">{{ label }}</p>
        <div v-if="quick.length" class="flex flex-wrap justify-center gap-2">
            <button v-for="q in quick" :key="q.label" type="button" class="h-8 rounded-full bg-muted px-3 text-sm font-semibold" @click="model = q.value">{{ q.label }}</button>
        </div>
        <div class="grid grid-cols-3 gap-2 rounded-3xl bg-muted p-2">
            <button v-for="k in keys" :key="k" type="button" class="h-12 rounded-xl bg-card font-display text-xl font-semibold active:bg-muted" :aria-label="LABELS[k] ?? k" @click="press(k)">
                <span v-if="k === 'del'" class="icon-[solar--backspace-linear] size-6" />
                <template v-else>{{ k === 'decimal' ? decimalSign() : k }}</template>
            </button>
        </div>
    </div>
</template>
