import { ref } from 'vue';
import { defineStore } from 'pinia';

// Estado de CLIENTE global (nunca datos de servidor): tema y preferencias de UI.
export const useUiStore = defineStore(
    'ui',
    () => {
        const themeMode = ref('light'); // 'light' | 'dark'. Claro por defecto: oscuro solo si la persona lo elige.
        const hideAmounts = ref(false); // el "ojo" de las cifras
        const setThemeMode = (mode) => {
            themeMode.value = mode === 'dark' ? 'dark' : 'light';
        };
        const toggleAmounts = () => {
            hideAmounts.value = !hideAmounts.value;
        };
        return { themeMode, hideAmounts, setThemeMode, toggleAmounts };
    },
    { persist: { key: 'cf:ui' } },
);
