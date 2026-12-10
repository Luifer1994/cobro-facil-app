# AppInputQuantity

Cantidad con − y + (pasajeros, bultos). Discos de AppButtonIcon; el valor en cifras tabulares.

**Archivo:** `starter/src/components/ui/inputs/AppInputQuantity.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputQuantity v-model="copies" :min="1" :max="3" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `min` | Number | `1` |  |
| `max` | Number | `4` |  |
| `unit` | String | `''` | "pasajeros" |
| `label` | String | `'Cantidad'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputQuantity } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputQuantity.vue`

```vue
<script setup>
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { icons } from '@/components/ui/icons';

// Cantidad con − y + (pasajeros, bultos). Discos de AppButtonIcon; el valor en cifras tabulares.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    min: { type: Number, default: 1 },
    max: { type: Number, default: 4 },
    unit: { type: String, default: '' }, // "pasajeros"
    label: { type: String, default: 'Cantidad' },
});
const model = defineModel({ type: Number, default: 1 });
const step = (d) => (model.value = Math.min(props.max, Math.max(props.min, (model.value ?? props.min) + d)));
</script>

<template>
    <div v-bind="$attrs" class="inline-flex h-14 items-center gap-2 rounded-full bg-muted p-1" role="group" :aria-label="label">
        <AppButtonIcon :icon="icons.minus" :label="`Menos ${unit}`.trim()" variant="card" :disabled="model <= min" :tooltip="false" @click="step(-1)" />
        <output class="min-w-16 text-center text-heading-md tabular-nums" aria-live="polite">{{ model }}<span v-if="unit" class="ml-1 text-caption text-muted-foreground">{{ unit }}</span></output>
        <AppButtonIcon :icon="icons.plus" :label="`Más ${unit}`.trim()" variant="card" :disabled="model >= max" :tooltip="false" @click="step(1)" />
    </div>
</template>
```
