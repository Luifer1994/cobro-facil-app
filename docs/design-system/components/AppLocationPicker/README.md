# AppLocationPicker

Ubicación de la casa al crear el crédito: toma el GPS y pone el pin; el cobrador lo arrastra al punto exacto. v-model = { lat, lng, accuracy }. En producción va sobre AppMap (MapLibre) con un marcador arrastrable.

**Archivo:** `starter/src/components/map/AppLocationPicker.vue` · **Grupo:** Mapas

## Uso

```vue
<AppLocationPicker v-model="form.ubicacion" auto-locate :accuracy="8" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLocationPicker } from '@/components/map';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/map/AppLocationPicker.vue`

```vue
<script setup>
import { ref } from 'vue';
import { townScene, pin } from '@/components/map/mapScene';
import { useCurrentPosition } from '@/composables';

// Ubicación de la casa al crear el crédito: toma el GPS y pone el pin; el cobrador lo arrastra al punto exacto.
// v-model = { lat, lng, accuracy }. En producción va sobre AppMap (MapLibre) con un marcador arrastrable.
const model = defineModel({ type: Object, default: null });
const { position, locate } = useCurrentPosition();
const svgEl = ref(null);
const point = ref({ x: 520, y: 330 });
let dragging = false;
const toSvg = (e) => { const p = svgEl.value.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svgEl.value.getScreenCTM().inverse()); };
const move = (e) => { if (!dragging) return; const p = toSvg(e); point.value = { x: p.x, y: p.y }; model.value = { lat: position.value?.lat, lng: position.value?.lng, x: p.x, y: p.y, adjusted: true }; };
</script>

<template>
    <div class="relative h-64 overflow-hidden rounded-[20px] bg-[var(--map-ground)]">
        <svg ref="svgEl" class="absolute inset-0 size-full touch-none" viewBox="320 180 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ubicación de la casa del cliente" @pointermove="move" @pointerup="dragging = false">
            <g v-html="townScene()" />
            <g class="cursor-grab" @pointerdown="dragging = true" v-html="pin(point.x, point.y, 'var(--primary)', '⌂', 1.35)" />
        </svg>
        <button type="button" class="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-card shadow-pop" aria-label="Usar mi ubicación" @click="locate"><span class="icon-[solar--gps-linear] size-5" /></button>
    </div>
</template>
```
