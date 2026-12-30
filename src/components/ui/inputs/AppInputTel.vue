<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { country as activeCountry } from '@/lib/country';
import { normalizePhone, phone, phoneTyping } from '@/lib/format';

// Celular con el indicativo del país del negocio (+57) y formato en vivo "300 456 7890".
// v-model guarda solo los dígitos nacionales ("3004567890"). `country`: otro país (el de un negocio que se registra).
defineOptions({ inheritAttrs: false });
const props = defineProps({ country: { type: Object, default: undefined } });
const model = defineModel({ type: String, default: '' });
const place = computed(() => props.country ?? activeCountry());
const placeholder = computed(() => phone(place.value.phone_example, place.value));
const display = computed({
    get: () => phoneTyping(normalizePhone(model.value, place.value), place.value),
    set: (value) => (model.value = normalizePhone(value, place.value)),
});
// Pegado puede venir con indicativo: si el campo lo cortara antes, se perderían los últimos números.
const paste = (event) => {
    event.preventDefault();
    model.value = normalizePhone(event.clipboardData?.getData('text') ?? '', place.value);
};
</script>

<template>
    <AppInput v-bind="$attrs" v-model="display" type="tel" :prefix="`+${place.dial}`" inputmode="tel" autocomplete="tel-national" :maxlength="placeholder.length" :placeholder="placeholder" @paste="paste" />
</template>
