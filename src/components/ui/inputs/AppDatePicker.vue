<script setup>
import { computed, useAttrs } from 'vue';
import { icons } from '@/components/ui/icons';

// Fecha (y hora con `time-only` o `show-time`) sobre PrimeVue DatePicker, en español (locale en main.js).
// Mismo aspecto que AppInput: píldora de 56px y el ícono en un disco.
defineOptions({ inheritAttrs: false });
const props = defineProps({ invalid: Boolean, timeOnly: Boolean });
const model = defineModel({ type: [Date, Array, String], default: null });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
// El id va solo en el control de adentro: en el contenedor quedaría repetido y la etiqueta no llevaría al control.
const rootAttrs = computed(() => {
    const { id, ...rest } = attrs;
    return rest;
});
</script>

<template>
    <div class="relative min-w-0">
        <DatePicker
            v-bind="rootAttrs"
            v-model="model"
            :input-id="inputId"
            :invalid="invalid"
            :time-only="timeOnly"
            :date-format="timeOnly ? undefined : 'dd/mm/yy'"
            hour-format="12"
            fluid
            :pt="{ pcInputText: { root: { class: '!h-10 !bg-field !pl-11' } }, panel: { class: '!rounded-xl !p-3 !shadow-pop' } }"
        />
        <span class="pointer-events-none absolute left-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[timeOnly ? icons.clock : icons.calendar, 'size-4']" />
        </span>
    </div>
</template>
