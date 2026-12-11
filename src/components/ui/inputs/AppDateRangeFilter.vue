<script setup>
import { computed, ref } from 'vue';
import { DATE_PRESETS, PAST_PRESETS, presetRange, rangeLabel } from '@/lib/dates';
import { dateKey, parseDate } from '@/lib/loan';

// Filtro de fecha de un listado: una pill "Fecha: Últimos 7 días" que abre los atajos (Hoy, Esta semana, Últimos 30 días…)
// y un calendario para elegir un rango propio. Modelo: { from, to, preset } en días 'YYYY-MM-DD' o null (sin filtro).
// `today`: el día del negocio. `fields` + v-model:field: qué fecha filtra (p. ej. Prestado / Termina).
defineOptions({ inheritAttrs: false });
const props = defineProps({
    today: { type: String, required: true },
    label: { type: String, default: 'Fecha' },
    presets: { type: Array, default: () => PAST_PRESETS },
    fields: { type: Array, default: () => [] },
});
const model = defineModel({ type: Object, default: null });
const field = defineModel('field', { type: String, default: null });

const panel = ref(null);
const draft = ref(null);
const shown = computed(() => props.presets.map((key) => ({ key, label: DATE_PRESETS[key].label })));
const fieldLabel = computed(() => props.fields.find((item) => item.value === field.value)?.label);
const text = computed(() => (model.value?.from ? [fieldLabel.value, rangeLabel(model.value)].filter(Boolean).join(': ') : props.label));

const open = (event) => {
    draft.value = model.value?.from ? [parseDate(model.value.from), parseDate(model.value.to)] : null;
    panel.value?.toggle(event);
};
const pick = (preset) => {
    model.value = presetRange(preset, props.today);
    panel.value?.hide();
};
// El calendario entrega [desde, hasta]; con un solo día tocado se toma ese día como rango.
const apply = () => {
    const [from, to] = draft.value ?? [];
    if (!from) return;
    model.value = { from: dateKey(from), to: dateKey(to ?? from), preset: null };
    panel.value?.hide();
};
const clear = () => {
    model.value = null;
    panel.value?.hide();
};
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        :aria-pressed="!!model?.from"
        :class="[
            'inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full pl-2.5 pr-3 text-[12.5px] font-semibold leading-none transition',
            model?.from ? 'bg-foreground text-background' : 'bg-muted text-foreground hover:bg-primary-soft',
        ]"
        @click="open"
    >
        <span class="icon-[solar--calendar-linear] size-[18px]" aria-hidden="true" />
        {{ text }}
        <span class="icon-[solar--alt-arrow-down-linear] size-3.5 opacity-70" aria-hidden="true" />
    </button>

    <Popover ref="panel" :pt="{ root: { class: '!rounded-xl !border-0 !shadow-pop max-w-[calc(100vw-1.5rem)]' }, content: { class: '!p-3' } }">
        <div class="flex flex-col gap-3">
            <SelectButton
                v-if="fields.length"
                v-model="field"
                :options="fields"
                option-label="label"
                option-value="value"
                :allow-empty="false"
                :pt="{
                    root: { class: 'grid w-full auto-cols-fr grid-flow-col gap-1 !rounded-full bg-muted p-1' },
                    pcToggleButton: {
                        root: ({ context }) => ({ class: ['!h-8 !rounded-full !border-0 !text-[12.5px] font-semibold', context.active ? '!bg-card !text-foreground' : '!bg-transparent !text-muted-foreground'] }),
                        content: { class: '!bg-transparent !shadow-none' },
                    },
                }"
            />
            <div class="flex flex-col gap-3 sm:flex-row">
                <div class="flex flex-wrap gap-1.5 sm:w-40 sm:flex-col sm:flex-nowrap">
                    <button
                        v-for="item in shown"
                        :key="item.key"
                        type="button"
                        :class="[
                            'h-8 shrink-0 rounded-full px-3 text-left text-[12.5px] font-semibold transition sm:rounded-lg',
                            model?.preset === item.key ? 'bg-foreground text-background' : 'bg-muted text-foreground hover:bg-primary-soft',
                        ]"
                        @click="pick(item.key)"
                    >
                        {{ item.label }}
                    </button>
                </div>
                <div class="flex flex-col gap-2">
                    <DatePicker v-model="draft" selection-mode="range" inline :manual-input="false" :pt="{ root: { class: '!w-full' }, panel: { class: '!border-0 !p-0' } }" />
                    <div class="flex items-center justify-end gap-2">
                        <button v-if="model?.from" type="button" class="h-9 rounded-full px-3 text-[13px] font-semibold text-muted-foreground hover:bg-muted" @click="clear">Quitar fecha</button>
                        <button type="button" class="h-9 rounded-full bg-primary px-4 text-[13px] font-semibold text-primary-foreground disabled:opacity-40" :disabled="!draft?.[0]" @click="apply">
                            Aplicar rango
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Popover>
</template>
