<script setup>
// Progreso de pasos (registro del negocio, nuevo crédito). current empieza en 1.
// steps: número de pasos o arreglo de etiquetas.
defineProps({ steps: { type: [Number, Array], required: true }, current: { type: Number, required: true } });
</script>

<template>
    <ol class="flex gap-2" :aria-label="`Paso ${current} de ${Array.isArray(steps) ? steps.length : steps}`">
        <li
            v-for="(step, index) in Array.isArray(steps) ? steps : Array.from({ length: steps })"
            :key="index"
            :aria-current="index + 1 === current ? 'step' : undefined"
            :class="['flex flex-1 flex-col gap-2 text-caption font-semibold', index + 1 === current ? 'text-foreground' : 'text-muted-foreground']"
        >
            <span :class="['h-1.5 rounded-full', index + 1 <= current ? 'bg-primary' : 'bg-muted']" />
            <span v-if="step">{{ index + 1 }}. {{ step }}</span>
        </li>
    </ol>
</template>
