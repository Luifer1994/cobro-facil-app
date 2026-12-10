<script setup>
import { icons } from '@/components/ui/icons';

// Sincronizar (barra de arriba, en todas las pantallas): dice el estado y al tocar sube, baja y refresca lo que se ve.
// En celular es solo el disco (con punto de color y cuántos faltan por subir); desde sm muestra también el texto.
// tone: ok | warning | danger · offline cambia el ícono a "sin señal" · busy gira el ícono.
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'ok' },
    busy: Boolean,
    offline: Boolean,
    pending: { type: Number, default: 0 },
});
defineEmits(['sync']);
const tones = {
    ok: ['bg-primary-soft text-primary-soft-foreground', 'bg-primary'],
    warning: ['bg-warning-soft text-warning', 'bg-warning'],
    danger: ['bg-danger-soft text-danger', 'bg-danger'],
};
</script>

<template>
    <button
        type="button"
        :class="['relative inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full text-xs font-bold whitespace-nowrap transition active:scale-95 max-sm:w-10 sm:h-9 sm:pl-3 sm:pr-2.5', tones[tone][0]]"
        :aria-label="offline ? `Sin conexión: ${label}` : `Sincronizar · ${label}`"
        :title="offline ? 'Sin conexión: trabajas con lo guardado' : 'Sincronizar y actualizar'"
        :aria-busy="busy"
        @click="$emit('sync')"
    >
        <span :class="['size-2 shrink-0 rounded-full max-sm:hidden', tones[tone][1], busy && 'animate-pulse']" />
        <span class="max-sm:hidden">{{ label }}</span>
        <span :class="[offline ? icons.offline : icons.refresh, 'size-[18px] shrink-0', busy && !offline && 'animate-spin']" aria-hidden="true" />
        <span
            v-if="pending"
            class="absolute -right-1 -top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background tabular-nums sm:hidden"
        >{{ pending }}</span>
    </button>
</template>
