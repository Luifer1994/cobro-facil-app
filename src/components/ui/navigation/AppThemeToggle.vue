<script setup>
import { computed } from 'vue';
import { useTheme } from '@/composables/ui';
import { AppButtonIcon } from '@/components/ui/buttons';

// Luna/sol. Va siempre junto al avatar (también en login).
const { isDark, toggle } = useTheme();
const label = computed(() => (isDark.value ? 'Usar tema claro' : 'Usar tema oscuro'));
</script>

<template>
    <AppButtonIcon :icon="isDark ? 'icon-[solar--sun-2-linear]' : 'icon-[solar--moon-linear]'" :label="label" @click="toggle" />
</template>
