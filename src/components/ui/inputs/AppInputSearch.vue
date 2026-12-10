<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { AppButtonIconClose } from '@/components/ui/buttons';
import { icons } from '@/components/ui/icons';

// Búsqueda: lupa en disco y botón para limpiar cuando hay texto.
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, default: '' });
</script>

<template>
    <div class="relative min-w-0">
        <AppInput v-bind="$attrs" v-model="model" type="search" :icon="icons.search" enterkeyhint="search" :class="model && '!pr-10'" />
        <span v-if="model" class="absolute right-1 top-1">
            <AppButtonIconClose size="sm" variant="ghost" label="Limpiar búsqueda" :tooltip="false" @click="model = ''" />
        </span>
    </div>
</template>
