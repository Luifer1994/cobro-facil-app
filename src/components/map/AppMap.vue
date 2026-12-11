<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import 'maplibre-gl/dist/maplibre-gl.css';
import { mapStyleFor } from '@/config/map';
import { declutterMapStyle, highlightMapPlaces, offlineTransformRequest, registerOfflineMap } from '@/lib/map';
import { useTheme } from '@/composables/ui';

// Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista.
// stops: [{ id, lat, lng, estado, label, title?, color?, small?, person?, live?, name? }]
//   small: punto chico (casas de clientes) · person: cobrador (avatar grande con su nombre debajo; `live` le pone halo) · color: token del color (p. ej. '--route-gold') que manda sobre el estado · estado: al-dia | atrasado | mora | done (cobrado, gris) | no-pago (gris)
// me: { lat, lng } · trail: [{ lat, lng }] el resto del recorrido, tenue · route: dibuja el recorrido recto en orden · line: [{ lat, lng }] recorrido ya armado (p. ej. por las
// calles hasta la siguiente parada), con la raya punteada del diseño · arrived: id de la parada a la que ya llegó (late).
// selected: id de la parada resaltada (el mapa vuela hasta ella) · fit: al cargar encuadra todas las paradas.
// focus: { lat, lng } nuevo cada vez que hay que llevar el mapa a un punto (p. ej. "mi ubicación").
// Funciona sin señal (lib/map/offlineMap). Estilo claro u oscuro según el tema (como Voy Pa Esa: VITE_MAP_STYLE_URL y
// VITE_MAP_STYLE_DARK_URL); al cambiar de tema se cambia el estilo y se vuelve a dibujar lo nuestro.
const props = defineProps({
    stops: { type: Array, default: () => [] },
    me: { type: Object, default: null },
    route: Boolean,
    line: { type: Array, default: null },
    // Resto del recorrido, tenue (lo que viene después de las próximas paradas).
    trail: { type: Array, default: null },
    // Muchos puntos (p. ej. las casas de los clientes en "En vivo"): se dibujan dentro del mapa (no como marcadores
    // sueltos) y se agrupan en burbujas con el número de puntos; al acercarse se ven sueltos. [{ id, lat, lng, color, kind }]
    points: { type: Array, default: null },
    selectedPoint: { type: [String, Number], default: null },
    // false: puntos sueltos sin agruparse (p. ej. Mi ruta, que también se usa sin señal).
    cluster: { type: Boolean, default: true },
    // false: no vuela solo al cambiar `selected` (la pantalla mueve el mapa con `focus` cuando el usuario elige).
    followSelected: { type: Boolean, default: true },
    arrived: { type: [String, Number], default: null },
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
let ready = false;
let resizeObserver;
const { isDark } = useTheme();
const COLOR_TOKEN = { 'al-dia': '--primary', atrasado: '--warning', mora: '--danger', done: '--map-done', 'no-pago': '--map-done' };
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const color = (estado) => token(COLOR_TOKEN[estado] ?? '--primary');
const isVisited = (estado) => estado === 'done' || estado === 'no-pago';

const dotClass = (on, visited, small) => [
    'relative grid place-items-center rounded-full font-bold text-white shadow-pop transition-transform',
    small && !on ? 'size-5 border-2 border-card text-[10px]' : 'border-[3px] border-card',
    on ? 'z-10 size-11 text-sm ring-4 ring-foreground/25' : small ? '' : visited ? 'size-6 text-[11px] opacity-90' : 'z-[1] size-8 text-xs',
].join(' ');

/**
 * Cobrador: pin en forma de gota del color de su ruta con sus iniciales (la punta queda en su posición), encima su nombre
 * con un punto verde si está en vivo (gris sin señal) y debajo un pulso en el suelo. `s.subtitle`: "hace 2 min".
 */
const personMarker = (s) => {
    const fill = s.color ? token(s.color) : color(s.estado);
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.className = 'flex flex-col items-center';
    wrap.style.zIndex = s.id === props.selected ? '7' : '5';

    const tag = document.createElement('span');
    tag.className = 'mb-1 flex max-w-60 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[11px] font-bold leading-none text-foreground shadow-pop';
    const dot = document.createElement('i');
    dot.className = `size-2 shrink-0 rounded-full ${s.live ? 'bg-success' : 'bg-muted-foreground'}`;
    const name = document.createElement('span');
    name.className = 'truncate';
    name.textContent = s.name ?? s.title ?? '';
    tag.append(dot, name);
    if (s.subtitle) {
        const when = document.createElement('span');
        when.className = 'shrink-0 font-semibold text-muted-foreground';
        when.textContent = s.subtitle;
        tag.append(when);
    }

    // Gota: un cuadrado con tres esquinas redondas girado 45°; las iniciales vuelven a quedar derechas.
    const pin = document.createElement('span');
    pin.className = ['grid size-11 -rotate-45 place-items-center rounded-[50%_50%_50%_0] border-[3px] border-white shadow-pop', s.id === props.selected ? 'ring-4 ring-foreground/30' : ''].join(' ');
    pin.style.background = fill;
    const initials = document.createElement('span');
    initials.className = 'rotate-45 text-sm font-extrabold text-white';
    initials.textContent = s.label ?? '';
    pin.append(initials);

    const ground = document.createElement('span');
    ground.className = 'relative mt-0.5 size-2.5 rounded-full border-2 border-white';
    ground.style.background = fill;
    if (s.live) {
        const halo = document.createElement('span');
        halo.className = 'pointer-events-none absolute -inset-3 animate-ping rounded-full opacity-50';
        halo.style.background = fill;
        ground.append(halo);
    }

    wrap.append(tag, pin, ground);
    return wrap;
};

const POINT_LAYERS = ['points-cluster', 'points-count', 'points-dot', 'points-selected'];
let pointHandlersBound = false;

/** Burbujas y puntos de `points` (fuente GeoJSON con agrupación). Al tocar una burbuja se acerca; al tocar un punto, stop-click. */
const drawPoints = () => {
    const features = (props.points ?? []).map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        properties: { id: p.id, color: token(p.color) || p.color || token('--primary'), pending: p.kind === 'pending' || p.kind === 'al-dia' || p.kind === 'atrasado' || p.kind === 'mora' ? 1 : 0 },
    }));
    const data = { type: 'FeatureCollection', features };
    const source = map.getSource('points');
    if (source) {
        source.setData(data);
    } else {
        map.addSource('points', props.cluster
            ? { type: 'geojson', data, cluster: true, clusterRadius: 42, clusterMaxZoom: 15, clusterProperties: { pending: ['+', ['get', 'pending']] } }
            : { type: 'geojson', data });
        const card = token('--card') || '#ffffff';
        // Burbuja: verde si aún hay pendientes en la zona, gris si ya se visitaron todos; más grande con más casas.
        map.addLayer({
            id: 'points-cluster', type: 'circle', source: 'points', filter: ['has', 'point_count'],
            paint: {
                'circle-color': ['case', ['>', ['get', 'pending'], 0], token('--primary'), token('--map-done')],
                'circle-radius': ['step', ['get', 'point_count'], 15, 10, 19, 50, 24, 200, 30],
                'circle-stroke-width': 3, 'circle-stroke-color': card, 'circle-opacity': 0.92,
            },
        });
        map.addLayer({
            id: 'points-count', type: 'symbol', source: 'points', filter: ['has', 'point_count'],
            layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true },
            paint: { 'text-color': '#ffffff' },
        });
        map.addLayer({
            id: 'points-dot', type: 'circle', source: 'points', filter: ['!', ['has', 'point_count']],
            paint: { 'circle-color': ['get', 'color'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 15, 6.5], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 11, 1, 15, 2], 'circle-stroke-color': card },
        });
        map.addLayer({
            id: 'points-selected', type: 'circle', source: 'points', filter: ['==', ['get', 'id'], ''],
            paint: { 'circle-color': ['get', 'color'], 'circle-radius': 10, 'circle-stroke-width': 4, 'circle-stroke-color': token('--foreground') || '#000' },
        });
    }
    map.setFilter('points-selected', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'id'], props.selectedPoint ?? '']]);
    if (pointHandlersBound) return;
    pointHandlersBound = true;
    map.on('click', 'points-cluster', async (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const zoom = await map.getSource('points').getClusterExpansionZoom(feature.properties.cluster_id);
        map.easeTo({ center: feature.geometry.coordinates, zoom });
    });
    map.on('click', 'points-dot', (event) => {
        const feature = event.features?.[0];
        if (feature) emit('stop-click', { id: feature.properties.id });
    });
    ['points-cluster', 'points-dot'].forEach((layer) => {
        map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
    });
};

const draw = () => {
    if (!ready) return;
    if (props.points) drawPoints();
    else POINT_LAYERS.forEach((layer) => map.getLayer(layer) && map.setLayoutProperty(layer, 'visibility', 'none'));
    markers.forEach((m) => m.remove());
    markers = props.stops.map((s) => {
        if (s.person) {
            const element = personMarker(s);
            element.setAttribute('aria-label', s.title ?? s.name ?? 'Cobrador');
            element.onclick = (event) => {
                event.stopPropagation();
                emit('stop-click', s);
            };
            // Ancla abajo: el punto del suelo queda exactamente en su posición.
            return new maplibre.Marker({ element, anchor: 'bottom', offset: [0, 5] }).setLngLat([s.lng, s.lat]).addTo(map);
        }
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = dotClass(s.id === props.selected, isVisited(s.estado), s.small);
        dot.style.background = s.color ? token(s.color) : color(s.estado);
        if (s.id === props.arrived) {
            // Llegó a la casa del cliente: la parada late hasta que cobra o se aleja.
            const pulse = document.createElement('span');
            pulse.className = 'pointer-events-none absolute -inset-2 animate-ping rounded-full opacity-50';
            pulse.style.background = s.color ? token(s.color) : color(s.estado);
            dot.appendChild(pulse);
        }
        const label = document.createElement('span');
        label.className = 'relative';
        label.textContent = s.label ?? '';
        dot.appendChild(label);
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

    const trailData = { type: 'Feature', geometry: { type: 'LineString', coordinates: (props.trail ?? []).map((p) => [p.lng, p.lat]) } };
    const trailSrc = map.getSource('trail');
    if (trailSrc) trailSrc.setData(trailData);
    else {
        map.addSource('trail', { type: 'geojson', data: trailData });
        map.addLayer({ id: 'trail', type: 'line', source: 'trail', paint: { 'line-color': token('--map-route'), 'line-width': 2.5, 'line-opacity': 0.35 }, layout: { 'line-join': 'round', 'line-cap': 'round' } });
    }

    const points = props.line ?? (props.route ? [props.me, ...props.stops.filter((s) => !isVisited(s.estado))].filter(Boolean) : []);
    const data = { type: 'Feature', geometry: { type: 'LineString', coordinates: points.map((p) => [p.lng, p.lat]) } };
    const src = map.getSource('route');
    if (src) src.setData(data);
    else {
        // Como en el diseño: trazo esmeralda y encima una raya punteada clara que marca el sentido.
        map.addSource('route', { type: 'geojson', data });
        map.addLayer({ id: 'route', type: 'line', source: 'route', paint: { 'line-color': token('--map-route'), 'line-width': 7, 'line-opacity': 0.9 }, layout: { 'line-join': 'round', 'line-cap': 'round' } });
        map.addLayer({ id: 'route-dash', type: 'line', source: 'route', paint: { 'line-color': token('--map-route-casing') || '#fff', 'line-width': 2, 'line-dasharray': [1, 6] }, layout: { 'line-join': 'round', 'line-cap': 'round' } });
    }
};

const fitAll = () => {
    const points = [props.me, ...props.stops, ...(props.points ?? [])].filter(Boolean);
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
    // Si la pantalla se cerró mientras cargaba MapLibre, no hay dónde dibujar.
    if (!el.value) return;
    registerOfflineMap(maplibre);
    const first = props.stops.find((s) => s.id === props.selected) ?? props.me ?? props.stops[0] ?? props.points?.[0] ?? { lat: 9.79, lng: -74.78 };
    // Todo lo que pide el mapa pasa por la copia del celular (lib/map/offlineMap): sin señal se sigue viendo.
    map = new maplibre.Map({ container: el.value, style: mapStyleFor(isDark.value), transformRequest: offlineTransformRequest, center: [first.lng, first.lat], zoom: props.zoom, attributionControl: { compact: true } });
    let fitted = false;
    // Cada vez que entra un estilo (al abrir y al cambiar entre claro y oscuro) se limpia y se vuelve a dibujar lo
    // nuestro: cambiar de estilo borra la línea de la ruta.
    map.on('style.load', () => {
        declutterMapStyle(map);
        highlightMapPlaces(map);
        ready = true;
        draw();
        if (!fitted && props.fit && props.selected === null) fitAll();
        fitted = true;
    });
    // El contenedor puede crecer después de montar (tarjeta, hoja que abre): sin esto el mapa queda recortado.
    resizeObserver = new ResizeObserver(() => map?.resize());
    resizeObserver.observe(el.value);
    watch(() => [props.stops, props.me, props.selected, props.line, props.trail, props.arrived, props.points, props.selectedPoint], draw, { deep: true });
    watch(() => props.selected, () => ready && props.followSelected && flyToSelected());
    watch(() => props.focus, (point) => point && map.flyTo({ center: [point.lng, point.lat], zoom: Math.max(map.getZoom(), props.zoom) }));
});
// Claro ↔ oscuro: se cambia el estilo del mapa (no se invierte el dibujo).
watch(isDark, (dark) => {
    if (!map) return;
    ready = false;
    map.setStyle(mapStyleFor(dark), { diff: false });
});
onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    map?.remove();
});

</script>

<template>
    <div ref="el" class="size-full overflow-hidden rounded-[20px] bg-[var(--map-ground)]" role="region" aria-label="Mapa" />
</template>
