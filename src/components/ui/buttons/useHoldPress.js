import { onBeforeUnmount, ref } from 'vue';

/** Mantener presionado (AppButtonHold): `progress` va de 0 a 100 en `props.duration` ms; si suelta antes, se cancela. */
export function useHoldPress(props, { onComplete, onCancel }) {
    const progress = ref(0);
    const holding = ref(false);
    let frame = 0;
    let startedAt = 0;

    const tick = (now) => {
        progress.value = Math.min(100, ((now - startedAt) / props.duration) * 100);
        if (progress.value >= 100) {
            holding.value = false;
            onComplete();
            return;
        }
        frame = requestAnimationFrame(tick);
    };
    const press = (event) => {
        if (props.done) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        holding.value = true;
        startedAt = performance.now();
        frame = requestAnimationFrame(tick);
    };
    const release = () => {
        if (!holding.value) return;
        cancelAnimationFrame(frame);
        holding.value = false;
        progress.value = 0;
        onCancel();
    };
    onBeforeUnmount(() => cancelAnimationFrame(frame));

    return { progress, holding, press, release };
}
