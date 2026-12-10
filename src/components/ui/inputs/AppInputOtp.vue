<script setup>
// Código de verificación (OTP). 6 casillas numéricas grandes, una por dígito.
defineOptions({ inheritAttrs: false });
defineProps({ length: { type: Number, default: 6 }, invalid: Boolean });
</script>

<template>
    <InputOtp
        v-bind="$attrs"
        :length="length"
        :invalid="invalid"
        integer-only
        :pt="{
            root: { class: 'justify-center gap-2' },
            pcInputText: { root: { class: '!h-12 !w-10 !rounded-md !p-0 text-center !text-heading-lg tabular-nums sm:!w-11' } },
        }"
    />
</template>
