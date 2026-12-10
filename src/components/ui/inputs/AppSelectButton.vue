<script setup>
// Segmentado en pill sobre SelectButton. Opciones: { label, value, icon? }.
// Segmentado: pista `muted` y el elegido en `card` (Hoy / Semana / Mes, Nuevo / Ya existe).
defineOptions({ inheritAttrs: false });
defineProps({ options: { type: Array, default: () => [] }, size: { type: String, default: 'lg' } });
</script>

<template>
    <SelectButton
        v-bind="$attrs"
        :options="options"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        :pt="{
            root: { class: 'grid w-full auto-cols-fr grid-flow-col gap-1 !rounded-full bg-muted p-1' },
            pcToggleButton: {
                root: ({ context }) => ({
                    class: [
                        '!rounded-full !border-0 font-semibold',
                        size === 'lg' ? '!h-11 !text-[14px]' : '!h-8 !text-[12.5px]',
                        context.active ? '!bg-card !text-foreground' : '!bg-transparent !text-muted-foreground',
                    ],
                }),
                content: { class: '!bg-transparent !shadow-none gap-2' },
            },
        }"
    >
        <template #option="{ option }">
            <span
                v-if="option.icon && size === 'lg'"
                :class="['-ml-1.5 grid size-8 place-items-center rounded-full', option.value === $attrs.modelValue ? 'bg-primary-soft' : 'bg-muted']"
            >
                <span :class="[option.icon, 'size-5']" aria-hidden="true" />
            </span>
            <span>{{ option.label }}</span>
        </template>
    </SelectButton>
</template>
