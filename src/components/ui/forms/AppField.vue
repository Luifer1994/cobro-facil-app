<script setup>
import { onMounted, ref } from 'vue';

// Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).
// Si adentro no hay un control con ese id (chips, opciones, fotos), la etiqueta nombra al grupo (role="group").
const props = defineProps({
    label: { type: String, default: undefined },
    name: { type: String, default: undefined },
    error: { type: String, default: '' },
    hint: { type: String, default: '' },
    required: Boolean,
});
const root = ref(null);
const isGroup = ref(false);
onMounted(() => {
    if (!props.name || !root.value) return;
    const control = root.value.querySelector(`[id="${CSS.escape(props.name)}"]`);
    isGroup.value = !control || !control.matches('input, textarea, select, button, [role=combobox], [contenteditable]');
});
const labelId = () => `${props.name}-label`;
const errorId = () => `${props.name}-error`;
</script>

<template>
    <div
        ref="root"
        class="flex min-w-0 flex-col gap-2"
        :role="isGroup ? 'group' : undefined"
        :aria-labelledby="isGroup && label ? labelId() : undefined"
        :aria-describedby="isGroup && error ? errorId() : undefined"
    >
        <component :is="isGroup ? 'span' : 'label'" v-if="label" :id="name ? labelId() : undefined" :for="isGroup ? undefined : name" class="text-label font-semibold">
            {{ label }}<span v-if="required" class="ml-0.5 text-danger" aria-hidden="true">*</span>
        </component>
        <slot />
        <p v-if="error" :id="name ? errorId() : undefined" class="flex items-center gap-1.5 text-caption font-semibold text-danger" role="alert">
            <span class="icon-[solar--danger-circle-linear] size-4 shrink-0" aria-hidden="true" />{{ error }}
        </p>
        <p v-else-if="hint" class="text-caption text-muted-foreground">{{ hint }}</p>
    </div>
</template>
