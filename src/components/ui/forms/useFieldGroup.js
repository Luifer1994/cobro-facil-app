import { onMounted, ref } from 'vue';

const CONTROLS = 'input, textarea, select, button, [role=combobox], [contenteditable]';

/** Si adentro de AppField no hay un control con el id de `props.name` (chips, opciones, fotos), la etiqueta nombra al grupo. */
export function useFieldGroup(props) {
    const root = ref(null);
    const isGroup = ref(false);
    onMounted(() => {
        if (!props.name || !root.value) return;
        const control = root.value.querySelector(`[id="${CSS.escape(props.name)}"]`);
        isGroup.value = !control?.matches(CONTROLS);
    });
    return { root, isGroup };
}
