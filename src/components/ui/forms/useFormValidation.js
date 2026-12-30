import { computed, ref, watch } from 'vue';
import { zodResolver } from '@primevue/forms/resolvers/zod';

/**
 * La validación de AppForm: une el esquema Zod con los campos de PrimeVue y con los que no lo son (`props.values`:
 * tarjetas de opción, fotos…), que toman el error de Zod con la misma forma ({ invalid, error: { message } }).
 * @param {(payload: { valid: boolean, values: object }) => void} onSubmit
 */
export function useFormValidation(props, onSubmit) {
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
        for (const issue of result.error?.issues ?? []) {
            const key = issue.path.join('.');
            if (key && !next[key]) next[key] = { invalid: true, error: { message: issue.message } };
        }
        extra.value = next;
        return result;
    };
    watch(() => props.values, () => submitted.value && validateAll(), { deep: true });

    // El estado de PrimeVue manda; los campos que no registró PrimeVue toman el error de Zod.
    const merge = ($form) => {
        const merged = { ...$form };
        Object.entries(extra.value).forEach(([key, state]) => {
            if (!merged[key]?.invalid) merged[key] = state;
        });
        return merged;
    };
    const submit = (event) => {
        submitted.value = true;
        const result = validateAll(event.values);
        onSubmit({ ...event, valid: event.valid && result.success, values: result.success ? result.data : { ...event.values, ...(props.values ?? {}) } });
    };

    return { resolver, initial, submitted, merge, submit };
}
