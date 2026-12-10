# AppBottomSheet

Hoja inferior estática (contenido del MapLayout). En móvil lleva tirador; desde lg es un panel. `deep`: hoja del color del fondo, para que la tarjeta del siguiente cliente resalte.

**Archivo:** `starter/src/components/ui/overlays/AppBottomSheet.vue` · **Grupo:** Overlays

## Uso

```vue
<AppBottomSheet><NextStopCard :stop="next" /></AppBottomSheet>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `deep` | Boolean | `false` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBottomSheet } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppBottomSheet.vue`

```vue
<script setup>
// Hoja inferior estática (contenido del MapLayout). En móvil lleva tirador; desde lg es un panel.
// `deep`: hoja del color del fondo, para que la tarjeta del siguiente cliente resalte.
defineProps({ deep: Boolean });
</script>

<template>
    <section :class="['min-h-full rounded-t-2xl px-5 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-3 lg:rounded-2xl lg:pb-6 lg:pt-6', deep ? 'bg-background' : 'bg-card']">
        <div class="mx-auto mb-4 h-1.5 w-11 rounded-full bg-muted lg:hidden" aria-hidden="true" />
        <slot />
    </section>
</template>
```
