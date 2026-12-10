import { ref } from 'vue';
import { defineStore } from 'pinia';

// Estado de CLIENTE global (nunca datos de servidor): tema y preferencias de UI.
export const useUiStore = defineStore(
    'ui',
    () => {
        const themeMode = ref('system'); // 'light' | 'dark' | 'system'
        const hideAmounts = ref(false); // el "ojo" de las cifras
        const locale = ref('es'); // 'es' | 'en'
        const setThemeMode = (mode) => {
            themeMode.value = mode;
        };
        const toggleAmounts = () => {
            hideAmounts.value = !hideAmounts.value;
        };
        const setLocale = (code) => {
            locale.value = code;
            document.documentElement.lang = code;
        };
        return { themeMode, hideAmounts, locale, setThemeMode, toggleAmounts, setLocale };
    },
    { persist: { key: 'cf:ui' } },
);
