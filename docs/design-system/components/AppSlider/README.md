# AppSlider

Rango (radio de búsqueda, km) sobre PrimeVue Slider, con el valor visible al lado.

**Archivo:** `starter/src/components/ui/inputs/AppSlider.vue` · **Grupo:** Formularios

## Uso

```vue
<AppSlider v-model="settings.maxDistanceMeters" :min="100" :max="1000" :step="50" unit="m" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `min` | Number | `0` |  |
| `max` | Number | `100` |  |
| `step` | Number | `1` |  |
| `unit` | String | `''` |  |
| `label` | String | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSlider } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppSlider.vue`

```vue
<script setup>
// Rango (radio de búsqueda, km) sobre PrimeVue Slider, con el valor visible al lado.
defineOptions({ inheritAttrs: false });
defineProps({
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    unit: { type: String, default: '' },
    label: { type: String, required: true },
});
const model = defineModel({ type: Number, default: 0 });
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
            <span class="text-label">{{ label }}</span>
            <output class="rounded-full bg-muted px-3 py-1 text-label tabular-nums">{{ model }}{{ unit ? ` ${unit}` : '' }}</output>
        </div>
        <Slider
            v-bind="$attrs"
            v-model="model"
            :min="min"
            :max="max"
            :step="step"
            :aria-label="label"
            :pt="{ root: { class: '!h-2 !rounded-full !bg-muted' }, range: { class: '!rounded-full !bg-primary' }, handle: { class: '!size-6 !-mt-2 !rounded-full !border-4 !border-accent !bg-card' } }"
        />
    </div>
</template>
```
