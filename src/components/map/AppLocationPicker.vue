<script setup>
import 'maplibre-gl/dist/maplibre-gl.css';
import { useLocationPicker } from '@/composables/map';

// Ubicación de la casa del cliente sobre el mapa real (MapLibre + OpenStreetMap).
// v-model = { lat, lng, accuracy } | null. Se toca el mapa, se arrastra el pin o se usa el GPS del celular;
// `accuracy` (metros) solo viene del GPS: si el pin se mueve a mano queda null. `readonly`: solo muestra el punto.
const props = defineProps({ readonly: Boolean, zoom: { type: Number, default: 16 } });
const model = defineModel({ type: Object, default: null });
const { el, locating, denied, useGps } = useLocationPicker(model, props);
</script>

<template>
    <div class="relative h-64 overflow-hidden rounded-[20px] bg-[var(--map-ground)]">
        <div ref="el" class="size-full" role="region" aria-label="Ubicación de la casa del cliente" />
        <template v-if="!readonly">
            <button type="button" class="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-card shadow-pop" aria-label="Usar mi ubicación" title="Usar mi ubicación" @click="useGps">
                <span :class="[locating ? 'icon-[solar--refresh-linear] animate-spin' : 'icon-[solar--gps-linear]', 'size-5']" aria-hidden="true" />
            </button>
            <p v-if="denied || !model" class="absolute bottom-3 left-3 right-14 rounded-xl bg-card px-3 py-2 text-caption shadow-pop">
                {{ denied ? 'No pudimos leer el GPS. Toca el mapa donde vive el cliente.' : 'Toca el mapa o usa tu ubicación para poner el pin.' }}
            </p>
        </template>
    </div>
</template>
