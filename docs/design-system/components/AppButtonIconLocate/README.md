# AppButtonIconLocate

Disco "locate": preset `locate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconLocate.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconLocate />
<AppButtonIconLocate size="sm" @click="…" />
```

## Reglas

- Preset `iconButtonPresets.locate`: ícono `icons.locate`, etiqueta accesible «Centrar en mi ubicación», variante `floating`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconLocate } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconLocate.vue`

```vue
<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "locate": preset `locate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.locate, ...$attrs }" />
</template>
```
