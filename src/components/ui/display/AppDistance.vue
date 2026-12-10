<script setup>
import { computed } from 'vue';
import { distance, eta } from '@/lib/format';
import { AppIcon } from '@/components/ui/icons';

// Distancia y tiempo estimado: "1,8 km · 6 min". meters y seconds son opcionales entre sí.
const props = defineProps({
    meters: { type: Number, default: undefined },
    seconds: { type: Number, default: undefined },
    icon: Boolean,
});
const parts = computed(() => [props.meters != null && distance(props.meters), props.seconds != null && eta(props.seconds)].filter(Boolean));
</script>

<template>
    <span class="inline-flex items-center gap-1.5 text-body-sm tabular-nums text-muted-foreground">
        <AppIcon v-if="icon" name="navigate" size="sm" />
        <span>{{ parts.join(' · ') }}</span>
    </span>
</template>
