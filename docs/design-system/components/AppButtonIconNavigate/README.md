# AppButtonIconNavigate

Disco "navigate": preset `navigate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconNavigate.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconNavigate />
<AppButtonIconNavigate size="sm" @click="…" />
```

## Reglas

- Preset `iconButtonPresets.navigate`: ícono `icons.navigate`, etiqueta accesible «Abrir navegación», variante `floating`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconNavigate } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconNavigate.vue`

```vue
<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "navigate": preset `navigate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.navigate, ...$attrs }" />
</template>
```
