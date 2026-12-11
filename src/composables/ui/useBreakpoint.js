import { useMediaQuery } from '@vueuse/core';

// Breakpoints de Tailwind: md 768 · lg 1024. Celular < 768, tablet 768–1023, escritorio ≥ 1024.
export const useIsMobile = () => useMediaQuery('(max-width: 767.98px)');
// Teléfono angosto (< 640 px, `max-sm` de Tailwind): donde la barra superior esconde el botón de tema.
export const useIsPhone = () => useMediaQuery('(max-width: 639.98px)');
export const useIsTablet = () => useMediaQuery('(min-width: 768px) and (max-width: 1023.98px)');
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');
