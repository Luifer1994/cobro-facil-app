# MapPreview

Mapa ilustrado con la MISMA API que AppMap (MapLibre): úsalo en maquetas, pruebas y mientras carga el mapa real. stops: [{ id, x, y, estado, label }] en coordenadas del pueblo (0–1000 × 0–700) · me: { x, y } · route: dibuja el recorrido en orden

**Archivo:** `starter/src/components/map/MapPreview.vue` · **Grupo:** Mapas

## Uso

```vue
<MapPreview :stops="pins" :me="me" route view-box="300 160 420 360" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `stops` | Array | `() => []` |  |
| `me` | Object | `null` |  |
| `route` | Boolean | `false` |  |
| `viewBox` | String | `'0 0 1000 700'` |  |

**Eventos:** `stop-click`

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { MapPreview } from '@/components/map';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/map/MapPreview.vue`

```vue
<script setup>
import { computed } from 'vue';
import { townScene, pin, streetPath, STATE_COLOR } from '@/components/map/mapScene';

// Mapa ilustrado con la MISMA API que AppMap (MapLibre): úsalo en maquetas, pruebas y mientras carga el mapa real.
// stops: [{ id, x, y, estado, label }] en coordenadas del pueblo (0–1000 × 0–700) · me: { x, y } · route: dibuja el recorrido en orden
const props = defineProps({ stops: { type: Array, default: () => [] }, me: { type: Object, default: null }, route: Boolean, viewBox: { type: String, default: '0 0 1000 700' } });
defineEmits(['stop-click']);
const svg = computed(() => {
    let s = townScene();
    if (props.route && props.stops.length) s += `<path d="${streetPath([props.me ?? props.stops[0], ...props.stops])}" fill="none" stroke="var(--map-route)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
    props.stops.slice().reverse().forEach((st) => (s += pin(st.x, st.y, STATE_COLOR[st.estado] ?? 'var(--primary)', st.label ?? '')));
    if (props.me) s += `<circle cx="${props.me.x}" cy="${props.me.y}" r="34" fill="var(--info)" opacity=".14"/><circle cx="${props.me.x}" cy="${props.me.y}" r="10" fill="var(--info)" stroke="#fff" stroke-width="4"/>`;
    return s;
});
</script>

<template>
    <div class="relative overflow-hidden rounded-[20px] bg-[var(--map-ground)]">
        <svg class="absolute inset-0 size-full" :viewBox="viewBox" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa de la ruta" v-html="svg" />
        <slot />
    </div>
</template>
```
