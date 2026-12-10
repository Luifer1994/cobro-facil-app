<script setup>
import { AppBadge } from '@/components/ui/display';
import { loanStatus } from '@/components/ui/cobro/loanStatus';

// Estado del crédito o de la cuota con palabra + punto (nunca color solo). Textos y tonos en loanStatus.js.
const props = defineProps({ status: { type: String, required: true } });
</script>

<template>
    <AppBadge :label="loanStatus[props.status]?.label ?? props.status" :tone="loanStatus[props.status]?.tone ?? 'neutral'" dot />
</template>
