<script setup>
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapCanvas } from '@/composables/map';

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
    // Navegar (como Voy Pa Esa / Waze): la cámara sigue a `me`, inclinada y mirando hacia adelante por `navPath` (el
    // camino por las calles). Si la persona mueve el mapa, vuelve sola a los RECENTER_AFTER_MS. `focus` recentra.
    navigation: Boolean,
    navPath: { type: Array, default: null },
    arrived: { type: [String, Number], default: null },
    zoom: { type: Number, default: 15 },
    selected: { type: [String, Number], default: null },
    fit: Boolean,
    focus: { type: Object, default: null },
});
const emit = defineEmits(['stop-click']);
const { el } = useMapCanvas(props, (stop) => emit('stop-click', stop));
</script>

<template>
    <div ref="el" class="size-full overflow-hidden rounded-[20px] bg-[var(--map-ground)]" role="region" aria-label="Mapa" />
</template>
