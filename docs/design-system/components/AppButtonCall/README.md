# AppButtonCall

Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).

**Archivo:** `starter/src/components/ui/buttons/AppButtonCall.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonCall />
<AppButtonCall size="lg" block :loading="isPending" />
<AppButtonCall label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `phone` | String | `—` |  · obligatorio |

## Reglas

- Preset `buttonPresets.call`: texto «Llamar», ícono `icons.call`, variante `secondary`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonCall } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonCall.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';
import { telHref } from '@/lib';

// Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true } });
const href = computed(() => telHref(props.phone));
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.call, ...$attrs }" as="a" :href="href" />
</template>
```
