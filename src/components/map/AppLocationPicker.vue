<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import 'maplibre-gl/dist/maplibre-gl.css';
import { FALLBACK_COORDS, useCurrentPosition } from '@/composables/device';

// Ubicación de la casa del cliente sobre el mapa real (MapLibre + OpenStreetMap).
// v-model = { lat, lng, accuracy } | null. Se toca el mapa, se arrastra el pin o se usa el GPS del celular;
// `accuracy` (metros) solo viene del GPS: si el pin se mueve a mano queda null. `readonly`: solo muestra el punto.
const props = defineProps({ readonly: Boolean, zoom: { type: Number, default: 16 } });
const model = defineModel({ type: Object, default: null });
const { position, denied, locate } = useCurrentPosition({ immediate: false });
const el = ref(null);
const locating = ref(false);
let map;
let marker;
let maplibre;

const round = (value) => Math.round(value * 1e7) / 1e7;
const place = ({ lat, lng, accuracy = null }) => {
    model.value = { lat: round(lat), lng: round(lng), accuracy };
};
const pinColor = () => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();

const drawPin = () => {
    if (!map) return;
    if (!model.value) {
        marker?.remove();
        marker = null;
        return;
    }
    const lngLat = [model.value.lng, model.value.lat];
    if (marker) return marker.setLngLat(lngLat);
    marker = new maplibre.Marker({ color: pinColor(), draggable: !props.readonly }).setLngLat(lngLat).addTo(map);
    marker.on('dragend', () => place(marker.getLngLat()));
};

const useGps = () => {
    locating.value = true;
    locate();
};

watch(position, (value) => {
    if (!locating.value || !value) return;
    locating.value = false;
    if (denied.value) return;
    place(value);
    map?.flyTo({ center: [value.lng, value.lat], zoom: props.zoom });
});
watch(model, drawPin, { deep: true });

onMounted(async () => {
    maplibre = (await import('maplibre-gl')).default;
    // Se cerró la pantalla mientras cargaba el mapa.
    if (!el.value) return;
    const center = model.value ?? FALLBACK_COORDS;
    map = new maplibre.Map({
        container: el.value,
        style: import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty',
        center: [center.lng, center.lat],
        zoom: model.value ? props.zoom : 13,
        interactive: !props.readonly,
        attributionControl: { compact: true },
    });
    map.on('load', drawPin);
    if (!props.readonly) map.on('click', (event) => place(event.lngLat));
});
onBeforeUnmount(() => map?.remove());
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
