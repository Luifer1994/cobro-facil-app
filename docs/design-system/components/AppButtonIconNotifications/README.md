# AppButtonIconNotifications

Disco "notifications": preset `notifications` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconNotifications.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconNotifications />
<AppButtonIconNotifications size="sm" @click="…" />
```

## Reglas

- Preset `iconButtonPresets.notifications`: ícono `icons.notifications`, etiqueta accesible «Notificaciones», variante `card`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconNotifications } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconNotifications.vue`

```vue
<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "notifications": preset `notifications` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.notifications, ...$attrs }" />
</template>
```
