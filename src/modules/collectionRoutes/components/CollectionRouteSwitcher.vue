<script setup>
import { AppSelect } from '@/components/ui/inputs'
import { useSwitchCollectionRoute } from '@/modules/collectionRoutes/composables'

// Ruta activa en la barra superior. No se dibuja si el usuario trabaja en una sola ruta.
const { canSwitch, options, activeRouteId, activeOption } = useSwitchCollectionRoute()
</script>

<template>
  <AppSelect v-if="canSwitch" v-model="activeRouteId" :options="options" size="sm" aria-label="Ruta en la que trabajas" class="max-w-24 shrink-0 min-[400px]:max-w-28 sm:max-w-44">
    <template #value>
      <span v-if="activeOption" class="flex min-w-0 items-center gap-2">
        <span :class="['size-2.5 shrink-0 rounded-full', activeOption.dot]" aria-hidden="true" />
        <span class="truncate">{{ activeOption.label }}</span>
      </span>
    </template>
    <template #option="{ option }">
      <span class="flex items-center gap-2">
        <span :class="['size-2.5 shrink-0 rounded-full', option.dot]" aria-hidden="true" />
        {{ option.label }}
      </span>
    </template>
  </AppSelect>
</template>
