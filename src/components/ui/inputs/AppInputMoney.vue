<script setup>
import { useAttrs } from 'vue';
import AppInputNumber from '@/components/ui/inputs/AppInputNumber.vue';
import { icons } from '@/components/ui/icons';
import { useMoneyInput } from '@/components/ui/inputs/useMoneyInput';

// Plata en la moneda del negocio, con miles mientras escribe: "$ 12.500" en Colombia (sin centavos), "$ 12.50" en Ecuador.
// v-model guarda siempre un entero: pesos (12500) o centavos donde se usan (1250).
defineOptions({ inheritAttrs: false });
const props = defineProps({ max: { type: Number, default: undefined }, invalid: Boolean });
const model = defineModel({ type: Number, default: null });
const attrs = useAttrs();
const { currency, withCents, limit, text, type, tidy } = useMoneyInput(model, props);
</script>

<template>
    <AppInputNumber v-if="!withCents" v-bind="attrs" v-model="model" :prefix="`${currency.symbol} `" :decimals="0" :min="0" :max="limit" :invalid="invalid" :icon="attrs.icon ?? icons.money" inputmode="numeric" />
    <div v-else class="relative min-w-0" :class="attrs.class">
        <InputText
            v-bind="{ ...attrs, class: undefined, icon: undefined }"
            :id="attrs.id ?? attrs.name"
            :model-value="text"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            :invalid="invalid"
            fluid
            :placeholder="attrs.placeholder ?? `0${currency.locale === 'es-MX' ? '.' : ','}00`"
            :class="['!h-10 !bg-field tabular-nums', currency.symbol.length > 2 ? '!pl-14' : '!pl-11']"
            @input="type"
            @blur="tidy"
        />
        <span class="pointer-events-none absolute left-1.5 top-1.5 grid h-7 min-w-7 place-items-center rounded-full bg-muted px-1.5 text-[13px] font-semibold text-foreground" aria-hidden="true">{{ currency.symbol }}</span>
    </div>
</template>
