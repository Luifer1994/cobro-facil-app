<script setup>
import { useHoldPress } from '@/components/ui/buttons/useHoldPress';

// Botón que solo se activa si se mantiene presionado `duration` ms (anular un pago o marcar incobrable: evita
// activarlo al guardar el celular en el bolsillo). Anillo de progreso alrededor.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    label: { type: String, required: true },
    ariaLabel: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    duration: { type: Number, default: 3000 },
    done: Boolean,
});
const emit = defineEmits(['complete', 'cancel']);
const { progress, holding, press, release } = useHoldPress(props, { onComplete: () => emit('complete'), onCancel: () => emit('cancel') });
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        :aria-label="ariaLabel ?? label"
        :class="[
            'relative inline-grid size-16 touch-none select-none place-items-center rounded-full bg-destructive text-destructive-foreground shadow-pop ring-6 ring-danger-soft transition',
            holding && 'scale-95',
            done && 'animate-sos-pulse',
        ]"
        @pointerdown.prevent="press"
        @pointerup="release"
        @pointercancel="release"
        @pointerleave="release"
        @contextmenu.prevent
    >
        <svg class="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)] -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
            <circle
                cx="38"
                cy="38"
                r="35"
                pathLength="100"
                fill="none"
                stroke="currentColor"
                class="text-danger"
                stroke-width="4"
                stroke-linecap="round"
                stroke-dasharray="100"
                :stroke-dashoffset="100 - progress"
            />
        </svg>
        <span class="relative grid place-items-center gap-0.5 text-caption font-extrabold tracking-wide">
            <span v-if="icon" :class="[icon, 'size-5']" aria-hidden="true" />
            {{ label }}
        </span>
    </button>
</template>
