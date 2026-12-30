import { computed, onBeforeUnmount, ref } from 'vue';

// Cuenta regresiva en segundos (reenviar OTP, oferta de 15 s). Estado de cliente. `onDone`: al llegar a 0.
export const useCountdown = (initialSeconds, { autoStart = true, onDone } = {}) => {
    const remaining = ref(initialSeconds);
    let timer;

    const stop = () => {
        clearInterval(timer);
        timer = undefined;
    };

    const start = (seconds = initialSeconds) => {
        stop();
        remaining.value = seconds;
        timer = setInterval(() => {
            remaining.value = Math.max(0, remaining.value - 1);
            if (remaining.value > 0) return;
            stop();
            onDone?.();
        }, 1000);
    };

    if (autoStart) start();
    onBeforeUnmount(stop);

    return { remaining, isDone: computed(() => remaining.value === 0), start, stop };
};

// Segundos transcurridos desde el montaje ("Sin señal hace 6 min").
export const useElapsed = (startAt = 0) => {
    const elapsed = ref(startAt);
    const timer = setInterval(() => {
        elapsed.value += 1;
    }, 1000);
    onBeforeUnmount(() => clearInterval(timer));
    return { elapsed };
};
