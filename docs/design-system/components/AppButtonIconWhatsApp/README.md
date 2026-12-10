# AppButtonIconWhatsApp

Abre WhatsApp con el número (+57) y un mensaje opcional.

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconWhatsApp.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconWhatsApp />
<AppButtonIconWhatsApp size="sm" @click="…" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `phone` | String | `—` |  · obligatorio |
| `message` | String | `''` |  |

## Reglas

- Preset `iconButtonPresets.whatsapp`: ícono `icons.whatsapp`, etiqueta accesible «Escribir por WhatsApp», variante `muted`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconWhatsApp } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconWhatsApp.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { whatsappHref } from '@/lib';

// Abre WhatsApp con el número (+57) y un mensaje opcional.
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true }, message: { type: String, default: '' } });
const href = computed(() => whatsappHref(props.phone, props.message));
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.whatsapp, ...$attrs }" as="a" :href="href" target="_blank" rel="noopener" />
</template>
```
