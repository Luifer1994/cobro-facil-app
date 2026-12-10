# AppButtonIconCall

Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconCall.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconCall />
<AppButtonIconCall size="sm" @click="…" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `phone` | String | `—` |  · obligatorio |

## Reglas

- Preset `iconButtonPresets.call`: ícono `icons.call`, etiqueta accesible «Llamar», variante `soft`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconCall } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconCall.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { telHref } from '@/lib';

// Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true } });
const href = computed(() => telHref(props.phone));
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.call, ...$attrs }" as="a" :href="href" />
</template>
```
