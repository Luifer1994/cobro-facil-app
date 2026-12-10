# AppForm

Formulario base: conecta el esquema Zod con zodResolver y expone el estado por campo en el slot: <AppForm v-slot="{ form }">. Emite `submit` con { valid, values }.  `values` (opcional): el objeto reactivo del formulario de feature. Sirve para validar también los campos que no son inputs de PrimeVue (tarjetas de opción, fotos, origen/destino): sus errores se suman a `form[campo]` con la misma forma ({ invalid, error: { message } }). El resolver valida los campos de PrimeVue junto con `values` (si lo hay), así `valid` cubre todo. El estado de PrimeVue manda; los campos que no registró PrimeVue toman el error de Zod.

**Archivo:** `starter/src/components/ui/forms/AppForm.vue` · **Grupo:** Formularios

## Uso

```vue
<AppForm :schema="userSchema" :initial-values="initial" @submit="save">…</AppForm>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `schema` | Object | `undefined` |  |
| `initialValues` | Object | `undefined` |  |
| `values` | Object | `undefined` |  |

**Eventos:** `submit`

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppForm } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/forms/AppForm.vue`

```vue
<script setup>
import { computed, ref, watch } from 'vue';
import { Form } from '@primevue/forms';
import { zodResolver } from '@primevue/forms/resolvers/zod';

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

// El resolver valida los campos de PrimeVue junto con `values` (si lo hay), así `valid` cubre todo.
const resolver = computed(() => {
    if (!props.schema) return undefined;
    const base = zodResolver(props.schema);
    return (event) => base({ ...event, values: { ...event.values, ...(props.values ?? {}) } });
});
const initial = computed(() => props.initialValues ?? props.values ?? {});

const submitted = ref(false);
const extra = ref({});

const validateAll = (formValues = {}) => {
    if (!props.schema) return { success: true, data: formValues };
    const result = props.schema.safeParse({ ...formValues, ...(props.values ?? {}) });
    const next = {};
    if (!result.success) {
        result.error.issues.forEach((issue) => {
            const key = issue.path.join('.');
            if (key && !next[key]) next[key] = { invalid: true, error: { message: issue.message } };
        });
    }
    extra.value = next;
    return result;
};

watch(
    () => props.values,
    () => submitted.value && validateAll(),
    { deep: true },
);

// El estado de PrimeVue manda; los campos que no registró PrimeVue toman el error de Zod.
const merge = ($form) => {
    const merged = { ...$form };
    Object.entries(extra.value).forEach(([key, state]) => {
        if (!merged[key]?.invalid) merged[key] = state;
    });
    return merged;
};

const onSubmit = (event) => {
    submitted.value = true;
    const result = validateAll(event.values);
    emit('submit', { ...event, valid: event.valid && result.success, values: result.success ? result.data : { ...event.values, ...(props.values ?? {}) } });
};
</script>

<template>
    <Form v-slot="$form" :resolver="resolver" :initial-values="initial" :validate-on-value-update="submitted" @submit="onSubmit">
        <slot :form="merge($form)" />
    </Form>
</template>
```
