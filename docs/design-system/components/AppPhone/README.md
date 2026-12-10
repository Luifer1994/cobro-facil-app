# AppPhone

Teléfono legible (300 456 7890) con acciones opcionales de llamar y WhatsApp.

**Archivo:** `starter/src/components/ui/display/AppPhone.vue` · **Grupo:** Datos

## Uso

```vue
<AppPhone :value="client.telefono" actions />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | String | `—` |  · obligatorio |
| `actions` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPhone } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppPhone.vue`

```vue
<script setup>
import { phone as formatPhone } from '@/lib';
import { AppButtonIconCall, AppButtonIconWhatsApp } from '@/components/ui/buttons';

// Teléfono legible (300 456 7890) con acciones opcionales de llamar y WhatsApp.
defineProps({
    value: { type: String, required: true },
    actions: Boolean,
});
</script>

<template>
    <span class="inline-flex items-center gap-2">
        <span class="text-body tabular-nums">+57 {{ formatPhone(value) }}</span>
        <template v-if="actions">
            <AppButtonIconCall :phone="value" size="sm" />
            <AppButtonIconWhatsApp :phone="value" size="sm" />
        </template>
    </span>
</template>
```
