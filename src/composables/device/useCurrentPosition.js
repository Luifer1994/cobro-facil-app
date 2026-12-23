import { onBeforeUnmount, onMounted, ref } from 'vue';
import { getDevicePosition, watchDevicePosition } from '@/lib/native';

/** Respaldo si el GPS no responde (centro del municipio del negocio; viene de la configuración). */
export const FALLBACK_COORDS = { lat: 9.7914, lng: -74.7836 };

// Posición del dispositivo (estado de cliente) con su precisión en metros: en la app nativa por el plugin (el permiso
// sale a nombre de Cobro Fácil), en la web por el navegador. `immediate: false` no pide el GPS hasta llamar `locate`.
export const useCurrentPosition = ({ watch = false, immediate = true } = {}) => {
    const position = ref(null);
    const denied = ref(false);
    let stopWatch;

    const onSuccess = (result) => {
        denied.value = false;
        position.value = { lat: result.coords.latitude, lng: result.coords.longitude, accuracy: Math.round(result.coords.accuracy) };
    };
    const onError = () => {
        denied.value = true;
        position.value ??= FALLBACK_COORDS;
    };

    const locate = () => getDevicePosition({ enableHighAccuracy: true, timeout: 8000 }).then(onSuccess, onError);

    onMounted(() => {
        if (watch) stopWatch = watchDevicePosition(onSuccess, onError, { enableHighAccuracy: true });
        else if (immediate) locate();
    });

    onBeforeUnmount(() => stopWatch?.());

    return { position, denied, locate };
};
