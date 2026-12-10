# AppButtonIconCancel

Disco "cancel": preset `cancel` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconCancel.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconCancel />
<AppButtonIconCancel size="sm" @click="…" />
```

## Reglas

- Preset `iconButtonPresets.cancel`: ícono `icons.cancel`, etiqueta accesible «Cancelar», variante `danger-soft`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconCancel } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconCancel.vue`

```vue
<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "cancel": preset `cancel` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.cancel, ...$attrs }" />
</template>
```
