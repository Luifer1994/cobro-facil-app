<script setup>
import { computed, nextTick, ref, useAttrs, watch } from 'vue';
import AppInputNumber from '@/components/ui/inputs/AppInputNumber.vue';
import { icons } from '@/components/ui/icons';
import { country } from '@/lib/country';
import { moneyInputText, readMoneyInput } from '@/lib/format';

// Plata en la moneda del negocio, con miles mientras escribe: "$ 12.500" en Colombia (sin centavos), "$ 12.50" en Ecuador.
// v-model guarda siempre un entero: pesos (12500) o centavos donde se usan (1250).
defineOptions({ inheritAttrs: false });
const props = defineProps({ max: { type: Number, default: undefined }, invalid: Boolean });
const model = defineModel({ type: Number, default: null });
const attrs = useAttrs();
const money = computed(() => country().money);
const withCents = computed(() => money.value.decimals > 0);
const limit = computed(() => props.max ?? (withCents.value ? 999999999 : 99999999));

// Con centavos: el texto que se está escribiendo ("12." todavía no cambia el valor).
const text = ref('');
let writing = false;
watch([model, money], ([value]) => {
    if (writing) return;
    if (withCents.value && readMoneyInput(text.value).value !== (value ?? null)) text.value = moneyInputText(value);
}, { immediate: true });

const type = async (event) => {
    const field = event.target;
    const raw = field.value;
    const caret = field.selectionStart ?? raw.length;
    const next = readMoneyInput(raw, { caret, typed: raw.length === text.value.length + 1, pasted: event.inputType === 'insertFromPaste', max: limit.value });
    // Primero lo escrito tal cual: si se tecleó algo que no vale ("12a"), el campo tiene que notar el cambio para repintarse.
    writing = true;
    text.value = raw;
    await nextTick();
    text.value = next.text;
    model.value = next.value;
    await nextTick();
    writing = false;
    if (document.activeElement === field) field.setSelectionRange(next.caret, next.caret);
};
const tidy = () => { text.value = moneyInputText(model.value); };
</script>

<template>
    <AppInputNumber v-if="!withCents" v-bind="attrs" v-model="model" :prefix="`${money.symbol} `" :decimals="0" :min="0" :max="limit" :invalid="invalid" :icon="attrs.icon ?? icons.money" inputmode="numeric" />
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
            :placeholder="attrs.placeholder ?? `0${money.locale === 'es-MX' ? '.' : ','}00`"
            :class="['!h-10 !bg-field tabular-nums', money.symbol.length > 2 ? '!pl-14' : '!pl-11']"
            @input="type"
            @blur="tidy"
        />
        <span class="pointer-events-none absolute left-1.5 top-1.5 grid h-7 min-w-7 place-items-center rounded-full bg-muted px-1.5 text-[13px] font-semibold text-foreground" aria-hidden="true">{{ money.symbol }}</span>
    </div>
</template>
