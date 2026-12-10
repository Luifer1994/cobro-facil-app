<script setup>
import { computed } from 'vue';
import { icons } from '@/components/ui/icons';

// Dirección con su marcador. kind: origin (punto) | destination (pin) | pickup | home | work.
const props = defineProps({
    title: { type: String, required: true },
    detail: { type: String, default: undefined },
    kind: { type: String, default: 'destination' },
});
const kinds = {
    origin: { icon: icons.origin, cls: 'bg-muted text-foreground' },
    destination: { icon: icons.pin, cls: 'bg-primary text-primary-foreground' },
    pickup: { icon: icons.user, cls: 'bg-primary text-primary-foreground' },
    home: { icon: icons.home, cls: 'bg-muted text-foreground' },
    work: { icon: icons.work, cls: 'bg-muted text-foreground' },
};
const k = computed(() => kinds[props.kind] ?? kinds.destination);
</script>

<template>
    <div class="flex min-w-0 items-center gap-3">
        <span :class="['grid size-10 shrink-0 place-items-center rounded-full', k.cls]">
            <span :class="[k.icon, 'size-5']" aria-hidden="true" />
        </span>
        <div class="min-w-0">
            <p class="truncate text-body font-medium">{{ title }}</p>
            <p v-if="detail" class="truncate text-body-sm text-muted-foreground">{{ detail }}</p>
        </div>
        <div v-if="$slots.default" class="ms-auto shrink-0"><slot /></div>
    </div>
</template>
