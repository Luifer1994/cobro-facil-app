<script setup>
// Grupo de radio en lista (motivo de cancelación, tipo de documento). Para opciones con ícono y
// datos usa AppOptionCard; para 2-3 opciones cortas, AppSelectButton.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    options: { type: Array, default: () => [] }, // [{ label, value, description? }]
    name: { type: String, required: true },
    label: { type: String, default: undefined },
});
const model = defineModel({ default: null });
</script>

<template>
    <div v-bind="$attrs" role="radiogroup" :aria-label="label" class="flex flex-col gap-2">
        <label
            v-for="o in options"
            :key="o.value"
            :class="['flex cursor-pointer items-start gap-3 rounded-lg p-4 transition', model === o.value ? 'bg-primary-soft' : 'bg-muted hover:bg-primary-soft/60']"
        >
            <RadioButton v-model="model" :input-id="`${props.name}-${o.value}`" :name="props.name" :value="o.value" class="mt-0.5" />
            <span class="min-w-0">
                <span :class="['block text-body font-medium', model === o.value && 'text-primary-soft-foreground']">{{ o.label }}</span>
                <span v-if="o.description" class="block text-body-sm text-muted-foreground">{{ o.description }}</span>
            </span>
        </label>
    </div>
</template>
