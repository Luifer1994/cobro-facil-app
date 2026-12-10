<script setup>
// Días de cobro. v-model = días SIN cobro (0 = domingo … 6 = sábado), igual que lib/loan.js.
const model = defineModel({ type: Array, default: () => [0] });
const days = [['L', 1], ['M', 2], ['X', 3], ['J', 4], ['V', 5], ['S', 6], ['D', 0]];
const toggle = (d) => (model.value = model.value.includes(d) ? model.value.filter((x) => x !== d) : [...model.value, d]);
</script>

<template>
    <div class="grid grid-cols-7 gap-1.5" role="group" aria-label="Días de cobro">
        <button v-for="[l, d] in days" :key="d" type="button" :aria-pressed="!model.includes(d)" :class="['h-9 rounded-lg text-[13px] font-bold transition', model.includes(d) ? 'bg-muted text-muted-foreground line-through' : 'bg-primary-soft text-primary-soft-foreground']" @click="toggle(d)">{{ l }}</button>
    </div>
</template>
