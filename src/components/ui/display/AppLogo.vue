<script setup>
import AppMark from '@/components/ui/display/AppMark.vue';

// Logo completo: isotipo + "Cobro Fácil" (Sora 700). En prosa se escribe "Cobro Fácil", con tilde y separado.
// variant: color (sobre claro u oscuro, sigue los tokens) · white (sobre la bóveda esmeralda o fotos).
defineProps({ size: { type: String, default: 'md' }, variant: { type: String, default: 'color' } });
const sizes = { sm: { mark: 'h-7', text: 'text-[18px]' }, md: { mark: 'h-9', text: 'text-[22px]' }, lg: { mark: 'h-12', text: 'text-[30px]' } };
</script>

<template>
    <span class="inline-flex items-center gap-2.5" aria-label="Cobro Fácil" role="img">
        <AppMark :kind="variant === 'white' ? 'white' : 'auto'" :class="sizes[size].mark" />
        <span :class="['font-display font-bold leading-none tracking-[-0.03em] whitespace-nowrap', sizes[size].text, variant === 'white' ? 'text-white' : 'text-foreground']" aria-hidden="true">
            Cobro <span :class="variant === 'white' ? 'text-accent' : 'text-primary'">Fácil</span>
        </span>
    </span>
</template>
