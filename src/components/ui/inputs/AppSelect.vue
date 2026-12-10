<script setup>
import { computed, useAttrs } from 'vue';

// size="md": select de formulario (40px, borde). size="sm": compacto (32px, fondo suave) para filtros.
defineOptions({ inheritAttrs: false });
defineProps({ options: { type: Array, default: () => [] }, size: { type: String, default: 'md' }, invalid: Boolean });
const attrs = useAttrs();
const labelId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <Select
        v-bind="$attrs"
        :label-id="labelId"
        :options="options"
        option-label="label"
        option-value="value"
        :invalid="invalid"
        :fluid="size === 'md'"
        :class="size === 'sm' ? '!h-8 !border-0 !bg-muted text-[12.5px] font-medium' : '!h-10 items-center'"
    >
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </Select>
</template>
