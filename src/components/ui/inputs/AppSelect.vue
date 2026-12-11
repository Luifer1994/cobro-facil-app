<script setup>
import { computed, useAttrs } from 'vue';

// size="md": select de formulario (40px, borde). size="sm": compacto (32px, fondo suave) para filtros.
defineOptions({ inheritAttrs: false });
defineProps({ options: { type: Array, default: () => [] }, size: { type: String, default: 'md' }, invalid: Boolean });
const attrs = useAttrs();
const labelId = computed(() => attrs.id ?? attrs.name);
// El id va solo en el control de adentro: en el contenedor quedaría repetido y la etiqueta no llevaría al control.
const rootAttrs = computed(() => {
    const { id, ...rest } = attrs;
    return rest;
});
const smallPt = {
    label: { class: '!flex !items-center !py-0 !pl-3 !pr-0 !text-[12.5px] !font-semibold' },
    dropdown: { class: '!w-8' },
};
</script>

<template>
    <Select
        v-bind="rootAttrs"
        :label-id="labelId"
        :options="options"
        option-label="label"
        option-value="value"
        :invalid="invalid"
        :fluid="size === 'md'"
        :pt="size === 'sm' ? smallPt : undefined"
        :class="size === 'sm' ? '!h-8 !border-0 !bg-muted' : '!h-10 items-center'"
    >
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </Select>
</template>
