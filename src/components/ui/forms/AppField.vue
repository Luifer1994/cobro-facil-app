<script setup>
// Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).
defineProps({
    label: { type: String, default: undefined },
    name: { type: String, default: undefined },
    error: { type: String, default: '' },
    hint: { type: String, default: '' },
    required: Boolean,
});
</script>

<template>
    <div class="flex min-w-0 flex-col gap-2">
        <label v-if="label" :for="name" class="text-label font-semibold">
            {{ label }}<span v-if="required" class="ml-0.5 text-danger" aria-hidden="true">*</span>
        </label>
        <slot />
        <p v-if="error" class="flex items-center gap-1.5 text-caption font-semibold text-danger" role="alert">
            <span class="icon-[solar--danger-circle-linear] size-4 shrink-0" aria-hidden="true" />{{ error }}
        </p>
        <p v-else-if="hint" class="text-caption text-muted-foreground">{{ hint }}</p>
    </div>
</template>
