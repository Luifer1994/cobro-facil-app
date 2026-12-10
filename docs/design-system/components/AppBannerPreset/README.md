# AppBannerPreset

Aviso de sistema por nombre: <AppBannerPreset name="location" />. Textos en feedbackPresets.js.

**Archivo:** `starter/src/components/ui/feedback/AppBannerPreset.vue` · **Grupo:** Feedback

## Uso

```vue
<AppBannerPreset name="offline" />  <!-- offline | location | update | verify -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `name` | String | `—` |  · obligatorio |

**Slots:** `action`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBannerPreset } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppBannerPreset.vue`

```vue
<script setup>
import AppBanner from '@/components/ui/feedback/AppBanner.vue';
import { bannerPresets } from '@/components/ui/feedback/feedbackPresets';

// Aviso de sistema por nombre: <AppBannerPreset name="location" />. Textos en feedbackPresets.js.
defineOptions({ inheritAttrs: false });
defineProps({ name: { type: String, required: true } });
</script>

<template>
    <AppBanner v-bind="{ ...bannerPresets[name], ...$attrs }"><template v-if="$slots.action" #action><slot name="action" /></template></AppBanner>
</template>
```
