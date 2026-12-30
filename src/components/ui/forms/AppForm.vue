<script setup>
import { Form } from '@primevue/forms';
import { useFormValidation } from '@/components/ui/forms/useFormValidation';

// Formulario base: conecta el esquema Zod con zodResolver y expone el estado por campo en el
// slot: <AppForm v-slot="{ form }">. Emite `submit` con { valid, values }.
//
// `values` (opcional): el objeto reactivo del formulario de feature. Sirve para validar también
// los campos que no son inputs de PrimeVue (tarjetas de opción, fotos, origen/destino): sus
// errores se suman a `form[campo]` con la misma forma ({ invalid, error: { message } }).
const props = defineProps({
    schema: { type: Object, default: undefined },
    initialValues: { type: Object, default: undefined },
    values: { type: Object, default: undefined },
});
const emit = defineEmits(['submit']);
const { resolver, initial, submitted, merge, submit } = useFormValidation(props, (payload) => emit('submit', payload));
</script>

<template>
    <Form v-slot="$form" :resolver="resolver" :initial-values="initial" :validate-on-value-update="submitted" @submit="submit">
        <slot :form="merge($form)" />
    </Form>
</template>
