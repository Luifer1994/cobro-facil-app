<script setup>
import { useMoneyKeypad } from '@/components/ui/cobro/useMoneyKeypad';
import { decimalSign } from '@/lib/format';

// Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000; en centavos donde se usan).
const model = defineModel({ type: Number, default: 0 });
defineProps({ quick: { type: Array, default: () => [] } }); // [{ label: 'Lo de hoy', value: 50000 }]
const LABELS = { del: 'Borrar', decimal: 'Decimales' };
const { keys, label, press } = useMoneyKeypad(model);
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
