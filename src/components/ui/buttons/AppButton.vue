<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { buttonSizes, buttonVariants, iconButtonSizes, iconSizeFor } from '@/components/ui/buttons/buttonVariants';

// BASE de todos los botones (sobre PrimeVue Button). Color y tamaño salen de buttonVariants.js.
// AppButtonIcon = AppButton con `icon-only`; los semánticos (AppButtonSave, AppButtonIconClose…)
// = AppButton/AppButtonIcon con un preset de buttonPresets.js.
// variant: primary | secondary | outline | ghost | danger | danger-ghost | danger-soft | accent | soft | card | muted | light | floating
defineOptions({ inheritAttrs: false });
const props = defineProps({
    label: { type: String, default: undefined },
    variant: { type: String, default: 'primary' },
    size: { type: String, default: 'md' }, // sm 40 · md 48 · lg 56
    icon: { type: String, default: undefined }, // clase Iconify: 'icon-[solar--add-circle-linear]' (mejor desde `icons`)
    iconPos: { type: String, default: 'left' },
    iconOnly: Boolean, // disco: el label pasa a aria-label
    collapse: Boolean, // solo ícono en celular (< md) y texto desde md: acción principal de una pantalla
    block: Boolean,
    loading: Boolean,
    disabled: Boolean,
    guardMs: { type: Number, default: 1000 }, // anti doble clic
    to: { type: [String, Object], default: undefined }, // con `to` se pinta como enlace (RouterLink) y conserva el estilo
});
const emit = defineEmits(['click']);

const guarded = ref(false);
let timer;
watch(
    () => props.loading,
    (now, before) => {
        if (before && !now) guarded.value = false;
    },
);

const onClick = (event) => {
    if (guarded.value || props.loading || props.disabled) return event.preventDefault();
    guarded.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (guarded.value = false), props.guardMs);
    emit('click', event);
};

const v = computed(() => buttonVariants[props.variant] ?? buttonVariants.primary);
const sizeClass = computed(() => {
    if (props.iconOnly) return ['!rounded-full !p-0', iconButtonSizes[props.size]];
    if (props.collapse) return [buttonSizes[props.size], 'max-md:!w-10 max-md:!min-w-10 max-md:!px-0'];
    return buttonSizes[props.size];
});
const pt = computed(() => (props.collapse ? { label: { class: 'max-md:sr-only' } } : undefined));
</script>

<template>
    <Button
        v-bind="{ ...$attrs, ...v.prime }"
        :as="to ? RouterLink : $attrs.as"
        :to="to"
        :label="iconOnly ? undefined : label"
        :aria-label="iconOnly || collapse ? label : $attrs['aria-label']"
        :pt="pt"
        :loading="loading"
        :disabled="disabled"
        :fluid="block"
        :icon-pos="iconPos"
        :icon="icon ? `${icon} ${iconSizeFor[size]}` : undefined"
        :class="['whitespace-nowrap leading-none', sizeClass, v.class]"
        @click="onClick"
    >
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </Button>
</template>
