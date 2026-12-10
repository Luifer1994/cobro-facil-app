import { onBeforeUnmount, onMounted, ref } from 'vue';

/** Respaldo si el GPS no responde (centro del municipio del negocio; viene de la configuración). */
export const FALLBACK_COORDS = { lat: 9.7914, lng: -74.7836 };

// Posición del dispositivo (estado de cliente) con su precisión en metros. En Capacitor se puede cambiar por
// @capacitor/geolocation sin tocar a quien la consume. `immediate: false` no pide el GPS hasta llamar `locate`.
export const useCurrentPosition = ({ watch = false, immediate = true } = {}) => {
    const position = ref(null);
    const denied = ref(false);
    let watchId;

    const onSuccess = (result) => {
        denied.value = false;
        position.value = { lat: result.coords.latitude, lng: result.coords.longitude, accuracy: Math.round(result.coords.accuracy) };
    };
    const onError = () => {
        denied.value = true;
        position.value ??= FALLBACK_COORDS;
    };

    const locate = () => {
        if (!navigator.geolocation) return onError();
        navigator.geolocation.getCurrentPosition(onSuccess, onError, { enableHighAccuracy: true, timeout: 8000 });
    };

    onMounted(() => {
        if (watch && navigator.geolocation) watchId = navigator.geolocation.watchPosition(onSuccess, onError, { enableHighAccuracy: true });
        else if (immediate) locate();
    });

    onBeforeUnmount(() => {
        if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
    });

    return { position, denied, locate };
};
