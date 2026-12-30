<script setup>
import { computed, useAttrs } from 'vue';
import { country } from '@/lib/country';

// BASE de los campos numéricos (sobre PrimeVue InputNumber), formato en vivo del país (es-CO en Colombia):
// miles con punto (1.250.000) y SIN decimales por defecto. AppInputMoney y AppInputDocument la usan.
// v-model es un Number (o null), nunca el texto con puntos.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    icon: { type: String, default: undefined },
    prefix: { type: String, default: undefined }, // "$ "
    suffix: { type: String, default: undefined }, // " km"
    decimals: { type: Number, default: 0 },
    grouping: { type: Boolean, default: true },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    invalid: Boolean,
});
const model = defineModel({ type: Number, default: null });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
// El id va solo en la caja de texto (input-id): si también quedara en el contenedor, habría dos elementos con el mismo
// id y la etiqueta (AppField) no llevaría a la caja.
const rootAttrs = computed(() => {
    const { id, ...rest } = attrs;
    return rest;
});
</script>

<template>
    <div class="relative min-w-0">
        <InputNumber
            v-bind="rootAttrs"
            v-model="model"
            :input-id="inputId"
            :locale="country().money.locale"
            mode="decimal"
            :use-grouping="grouping"
            :min-fraction-digits="0"
            :max-fraction-digits="decimals"
            :prefix="prefix"
            :suffix="suffix"
            :min="min"
            :max="max"
            :invalid="invalid"
            fluid
            :pt="{ pcInputText: { root: { class: ['!h-10 !bg-field tabular-nums', icon && '!pl-11'] } } }"
        />
        <span v-if="icon" class="pointer-events-none absolute left-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[icon, 'size-4']" />
        </span>
    </div>
</template>
