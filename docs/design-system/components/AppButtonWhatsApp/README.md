# AppButtonWhatsApp

Abre WhatsApp con el número (+57) y un mensaje opcional.

**Archivo:** `starter/src/components/ui/buttons/AppButtonWhatsApp.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonWhatsApp />
<AppButtonWhatsApp size="lg" block :loading="isPending" />
<AppButtonWhatsApp label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `phone` | String | `—` |  · obligatorio |
| `message` | String | `''` |  |

## Reglas

- Preset `buttonPresets.whatsapp`: texto «WhatsApp», ícono `icons.whatsapp`, variante `secondary`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonWhatsApp } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonWhatsApp.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';
import { whatsappHref } from '@/lib';

// Abre WhatsApp con el número (+57) y un mensaje opcional.
defineOptions({ inheritAttrs: false });
const props = defineProps({ phone: { type: String, required: true }, message: { type: String, default: '' } });
const href = computed(() => whatsappHref(props.phone, props.message));
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.whatsapp, ...$attrs }" as="a" :href="href" target="_blank" rel="noopener" />
</template>
```
