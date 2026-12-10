<script setup>
import { icons } from '@/components/ui/icons';

// Migas de pan para el panel de administración. items: [{ label, to? }]; el último es la página actual.
defineProps({ items: { type: Array, required: true } });
</script>

<template>
    <nav aria-label="Ruta de navegación">
        <ol class="flex flex-wrap items-center gap-1.5 text-body-sm">
            <li v-for="(item, index) in items" :key="item.label" class="flex items-center gap-1.5">
                <span v-if="index > 0" :class="[icons.next, 'size-3.5 text-muted-foreground']" aria-hidden="true" />
                <RouterLink v-if="item.to && index < items.length - 1" :to="item.to" class="text-muted-foreground hover:text-foreground">{{ item.label }}</RouterLink>
                <span v-else aria-current="page" class="font-medium">{{ item.label }}</span>
            </li>
        </ol>
    </nav>
</template>
