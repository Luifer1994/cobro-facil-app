# MapLayout

Pantallas sobre el mapa (Mi ruta del cobrador, cobradores en vivo, zonas de las rutas). #map         el mapa (AppMap real o MapPreview), ocupa el fondo #top         controles flotantes superiores #dock-start  acción sobre la hoja a la izquierda (llamar al cliente)  · #dock-end  a la derecha (centrar mapa) #before-sheet franja pegada a la hoja (banner de ETA) default      contenido de la hoja (celular) / panel lateral de 420px (≥ 1024px) #overlay     modales sobre el mapa En celular el mapa se corre hacia arriba para que su centro quede sobre la hoja; en escritorio, a la derecha del panel.

**Archivo:** `starter/src/layout/MapLayout.vue` · **Grupo:** Layouts

## Uso

```vue
<MapLayout>
  <template #map><AppMap :stops="stops" :me="me" route /></template>
  <NextStopCard :stop="next" />
</MapLayout>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `tall` | Boolean | `false` |  |
| `deep` | Boolean | `false` |  |

**Slots:** `before-sheet`, `dock-end`, `dock-start`, `map`, `overlay`, `top`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { MapLayout } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/MapLayout.vue`

```vue
<script setup>
import { AppBottomSheet } from '@/components/ui/overlays';

// Pantallas sobre el mapa (Mi ruta del cobrador, cobradores en vivo, zonas de las rutas).
//  #map         el mapa (AppMap real o MapPreview), ocupa el fondo
//  #top         controles flotantes superiores
//  #dock-start  acción sobre la hoja a la izquierda (llamar al cliente)  · #dock-end  a la derecha (centrar mapa)
//  #before-sheet franja pegada a la hoja (banner de ETA)
//  default      contenido de la hoja (celular) / panel lateral de 420px (≥ 1024px)
//  #overlay     modales sobre el mapa
// En celular el mapa se corre hacia arriba para que su centro quede sobre la hoja;
// en escritorio, a la derecha del panel.
defineProps({ tall: Boolean, deep: Boolean });
</script>

<template>
    <div class="relative h-dvh overflow-hidden bg-(--map-ground) text-foreground">
        <div class="absolute inset-x-0 bottom-[30%] top-0 lg:bottom-0 lg:left-[440px]">
            <slot name="map" />
        </div>

        <div class="pointer-events-none absolute inset-x-4 top-[calc(1rem+env(safe-area-inset-top))] z-10 flex items-start justify-between gap-3 lg:left-[456px] lg:right-6 lg:top-6">
            <div class="pointer-events-auto contents"><slot name="top" /></div>
        </div>

        <div
            :class="[
                'pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col',
                tall ? 'max-h-[82%]' : 'max-h-[66%]',
                'lg:bottom-4 lg:left-4 lg:right-auto lg:top-4 lg:max-h-none lg:w-[408px] lg:justify-start',
            ]"
        >
            <div class="pointer-events-none flex items-end justify-between gap-3 px-4 pb-3 lg:fixed lg:bottom-6 lg:right-6 lg:flex-col-reverse lg:items-end lg:p-0">
                <div class="pointer-events-auto"><slot name="dock-start" /></div>
                <div class="pointer-events-auto flex flex-col gap-3"><slot name="dock-end" /></div>
            </div>
            <div class="pointer-events-auto min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-t-2xl [scrollbar-width:none] lg:flex-1 lg:rounded-2xl lg:bg-card lg:shadow-dock">
                <slot name="before-sheet" />
                <AppBottomSheet :deep="deep" :class="$slots['before-sheet'] && 'relative -mt-8'"><slot /></AppBottomSheet>
            </div>
        </div>

        <slot name="overlay" />
    </div>
</template>
```
