# AppMap

Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista. stops: [{ id, lat, lng, estado, label }] · me: { lat, lng } · route: dibuja el recorrido en orden. El estilo sale de VITE_MAP_STYLE_URL (p. ej. OpenFreeMap) y toma los colores del tema en `--map-*`.

**Archivo:** `starter/src/components/map/AppMap.vue` · **Grupo:** Mapas

## Uso

```vue
<AppMap mode="ruta" :stops="ordered" :me="position" @stop-click="openCollect" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `stops` | Array | `() => []` |  |
| `me` | Object | `null` |  |
| `route` | Boolean | `false` |  |
| `zoom` | Number | `15` |  |

**Eventos:** `stop-click`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppMap } from '@/components/map';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/map/AppMap.vue`

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import 'maplibre-gl/dist/maplibre-gl.css';

// Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista.
// stops: [{ id, lat, lng, estado, label }] · me: { lat, lng } · route: dibuja el recorrido en orden.
// El estilo sale de VITE_MAP_STYLE_URL (p. ej. OpenFreeMap) y toma los colores del tema en `--map-*`.
const props = defineProps({ stops: { type: Array, default: () => [] }, me: { type: Object, default: null }, route: Boolean, zoom: { type: Number, default: 15 } });
const emit = defineEmits(['stop-click']);
const el = ref(null);
let map;
let markers = [];
const color = (estado) => getComputedStyle(document.documentElement).getPropertyValue({ 'al-dia': '--primary', atrasado: '--warning', mora: '--danger' }[estado] ?? '--primary').trim();

const draw = (maplibre) => {
    markers.forEach((m) => m.remove());
    markers = props.stops.map((s) => {
        const dot = document.createElement('button');
        dot.className = 'grid size-8 place-items-center rounded-full border-[3px] border-card text-xs font-bold text-white';
        dot.style.background = color(s.estado);
        dot.textContent = s.label ?? '';
        dot.setAttribute('aria-label', s.title ?? `Parada ${s.label}`);
        dot.onclick = () => emit('stop-click', s);
        return new maplibre.Marker({ element: dot }).setLngLat([s.lng, s.lat]).addTo(map);
    });
    const coords = [props.me, ...props.stops].filter(Boolean).map((p) => [p.lng, p.lat]);
    const src = map.getSource('route');
    const data = { type: 'Feature', geometry: { type: 'LineString', coordinates: props.route ? coords : [] } };
    if (src) src.setData(data);
    else {
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': color('al-dia'), 'line-width': 6 }, layout: { 'line-join': 'round', 'line-cap': 'round' } });
    }
};

onMounted(async () => {
    const maplibre = (await import('maplibre-gl')).default;
    const center = props.me ?? props.stops[0] ?? { lat: 9.79, lng: -74.78 };
    map = new maplibre.Map({ container: el.value, style: import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty', center: [center.lng, center.lat], zoom: props.zoom, attributionControl: { compact: true } });
    map.on('load', () => draw(maplibre));
    watch(() => [props.stops, props.me], () => map.loaded() && draw(maplibre), { deep: true });
});
onBeforeUnmount(() => map?.remove());
</script>

<template>
    <div ref="el" class="size-full overflow-hidden rounded-[20px] bg-[var(--map-ground)]" role="region" aria-label="Mapa" />
</template>
```
