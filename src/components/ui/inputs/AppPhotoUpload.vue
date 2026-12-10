<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';

// Casilla para una foto (cliente, cédula, casa, negocio o evidencia del pago) con vista previa. v-model = File | null.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    title: { type: String, required: true },
    hint: { type: String, default: undefined },
    icon: { type: String, default: 'icon-[solar--camera-linear]' },
    previewUrl: { type: String, default: null },
    invalid: Boolean,
    errorText: { type: String, default: undefined },
    accept: { type: String, default: 'image/*' },
    capture: { type: String, default: undefined },
});
const model = defineModel({ default: null });
const objectUrl = ref(null);

watch(
    model,
    (file) => {
        if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
        objectUrl.value = file instanceof Blob ? URL.createObjectURL(file) : null;
    },
    { immediate: true },
);
onBeforeUnmount(() => objectUrl.value && URL.revokeObjectURL(objectUrl.value));

const preview = computed(() => objectUrl.value ?? props.previewUrl);
const onChange = (event) => {
    model.value = event.target.files?.[0] ?? null;
};
</script>

<template>
    <label
        :class="[
            'relative flex aspect-[4/3] max-w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl p-4 text-center transition',
            preview ? '' : 'border-2 border-dashed bg-muted',
            invalid ? 'border-danger' : 'border-input hover:border-foreground',
        ]"
    >
        <template v-if="preview">
            <img :src="preview" :alt="title" class="absolute inset-0 size-full object-cover" />
            <span class="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-caption font-semibold text-success">
                <span class="icon-[solar--check-circle-linear] size-4" aria-hidden="true" />{{ title }}
            </span>
        </template>
        <template v-else>
            <span class="grid size-11 place-items-center rounded-full bg-card"><span :class="[icon, 'size-5']" aria-hidden="true" /></span>
            <span class="text-label font-semibold">{{ title }}</span>
            <span :class="['text-caption', invalid ? 'font-semibold text-danger' : 'text-muted-foreground']">{{ invalid && errorText ? errorText : hint }}</span>
        </template>
        <input v-bind="$attrs" class="absolute inset-0 cursor-pointer opacity-0" type="file" :accept="accept" :capture="capture" :aria-label="title" @change="onChange" />
    </label>
</template>
