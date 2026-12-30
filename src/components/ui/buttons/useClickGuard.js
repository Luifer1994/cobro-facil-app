import { ref, watch } from 'vue';

/** Anti doble clic de AppButton: después de un clic no acepta otro por `guardMs`, o hasta que termina de cargar. */
export function useClickGuard(props, onClick) {
    const guarded = ref(false);
    let timer;
    watch(() => props.loading, (now, before) => {
        if (before && !now) guarded.value = false;
    });

    return (event) => {
        if (guarded.value || props.loading || props.disabled) return event.preventDefault();
        guarded.value = true;
        clearTimeout(timer);
        timer = setTimeout(() => (guarded.value = false), props.guardMs);
        onClick(event);
    };
}
