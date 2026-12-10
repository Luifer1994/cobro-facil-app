<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import 'maplibre-gl/dist/maplibre-gl.css';

// Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista.
// stops: [{ id, lat, lng, estado, label, title? }] · me: { lat, lng } · route: dibuja el recorrido en orden.
// selected: id de la parada resaltada (el mapa vuela hasta ella) · fit: al cargar encuadra todas las paradas.
// focus: { lat, lng } nuevo cada vez que hay que llevar el mapa a un punto (p. ej. "mi ubicación").
// El estilo sale de VITE_MAP_STYLE_URL (p. ej. OpenFreeMap) y toma los colores del tema en `--map-*`.
const props = defineProps({
    stops: { type: Array, default: () => [] },
    me: { type: Object, default: null },
    route: Boolean,
    zoom: { type: Number, default: 15 },
    selected: { type: [String, Number], default: null },
    fit: Boolean,
    focus: { type: Object, default: null },
});
const emit = defineEmits(['stop-click']);
const el = ref(null);
let map;
let maplibre;
let markers = [];
let meMarker;
const color = (estado) => getComputedStyle(document.documentElement).getPropertyValue({ 'al-dia': '--primary', atrasado: '--warning', mora: '--danger' }[estado] ?? '--primary').trim();

const dotClass = (on) => [
    'grid place-items-center rounded-full border-[3px] border-card font-bold text-white shadow-pop transition-transform',
    on ? 'z-10 size-11 text-sm ring-4 ring-foreground/25' : 'size-8 text-xs',
].join(' ');

const draw = () => {
    markers.forEach((m) => m.remove());
    markers = props.stops.map((s) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = dotClass(s.id === props.selected);
        dot.style.background = color(s.estado);
        dot.textContent = s.label ?? '';
        dot.setAttribute('aria-label', s.title ?? `Parada ${s.label}`);
        dot.onclick = (event) => {
            event.stopPropagation();
            emit('stop-click', s);
        };
        return new maplibre.Marker({ element: dot }).setLngLat([s.lng, s.lat]).addTo(map);
    });

    meMarker?.remove();
    meMarker = null;
    if (props.me) {
        const me = document.createElement('span');
        me.className = 'block size-4 rounded-full border-[3px] border-white bg-info shadow-[0_0_0_10px_color-mix(in_srgb,var(--info)_18%,transparent)]';
        me.setAttribute('aria-label', 'Tu ubicación');
        meMarker = new maplibre.Marker({ element: me }).setLngLat([props.me.lng, props.me.lat]).addTo(map);
    }

    const coords = [props.me, ...props.stops].filter(Boolean).map((p) => [p.lng, p.lat]);
    const src = map.getSource('route');
    const data = { type: 'Feature', geometry: { type: 'LineString', coordinates: props.route ? coords : [] } };
    if (src) src.setData(data);
    else {
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': color('al-dia'), 'line-width': 6 }, layout: { 'line-join': 'round', 'line-cap': 'round' } });
    }
};

const fitAll = () => {
    const points = [props.me, ...props.stops].filter(Boolean);
    if (points.length < 2) return;
    const bounds = points.reduce((box, p) => box.extend([p.lng, p.lat]), new maplibre.LngLatBounds([points[0].lng, points[0].lat], [points[0].lng, points[0].lat]));
    map.fitBounds(bounds, { padding: 60, maxZoom: props.zoom, duration: 0 });
};

const flyToSelected = () => {
    const stop = props.stops.find((s) => s.id === props.selected);
    if (stop) map.flyTo({ center: [stop.lng, stop.lat], zoom: Math.max(map.getZoom(), props.zoom) });
};

onMounted(async () => {
    maplibre = (await import('maplibre-gl')).default;
    const first = props.stops.find((s) => s.id === props.selected) ?? props.me ?? props.stops[0] ?? { lat: 9.79, lng: -74.78 };
    map = new maplibre.Map({ container: el.value, style: import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty', center: [first.lng, first.lat], zoom: props.zoom, attributionControl: { compact: true } });
    map.on('load', () => {
        draw();
        if (props.fit && props.selected === null) fitAll();
    });
    watch(() => [props.stops, props.me, props.selected], () => map.loaded() && draw(), { deep: true });
    watch(() => props.selected, () => map.loaded() && flyToSelected());
    watch(() => props.focus, (point) => point && map.flyTo({ center: [point.lng, point.lat], zoom: Math.max(map.getZoom(), props.zoom) }));
});
onBeforeUnmount(() => map?.remove());

</script>

<template>
    <div ref="el" class="size-full overflow-hidden rounded-[20px] bg-[var(--map-ground)]" role="region" aria-label="Mapa" />
</template>
