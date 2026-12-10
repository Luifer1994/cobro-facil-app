# AppInputNumber

BASE de los campos numéricos (sobre PrimeVue InputNumber), formato es-CO en vivo: miles con punto (1.250.000) y SIN decimales por defecto. AppInputMoney y AppInputDocument la usan. v-model es un Number (o null), nunca el texto con puntos.

**Archivo:** `starter/src/components/ui/inputs/AppInputNumber.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputNumber v-model="form.cuotas" :min="1" :max="120" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `icon` | String | `undefined` |  |
| `prefix` | String | `undefined` | "$ " |
| `suffix` | String | `undefined` | " km" |
| `decimals` | Number | `0` |  |
| `grouping` | Boolean | `true` |  |
| `min` | Number | `undefined` |  |
| `max` | Number | `undefined` |  |
| `invalid` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputNumber } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputNumber.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';

// BASE de los campos numéricos (sobre PrimeVue InputNumber), formato es-CO en vivo:
// miles con punto (1.250.000) y SIN decimales por defecto. AppInputMoney y AppInputDocument la usan.
// v-model es un Number (o null), nunca el texto con puntos.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    icon: { type: String, default: undefined },
    prefix: { type: String, default: undefined }, // "$ "
    suffix: { type: String, default: undefined }, // " km"
    decimals: { type: Number, default: 0 },
    grouping: { type: Boolean, default: true },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    invalid: Boolean,
});
const model = defineModel({ type: Number, default: null });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <div class="relative min-w-0">
        <InputNumber
            v-bind="$attrs"
            v-model="model"
            :input-id="inputId"
            locale="es-CO"
            mode="decimal"
            :use-grouping="grouping"
            :min-fraction-digits="0"
            :max-fraction-digits="decimals"
            :prefix="prefix"
            :suffix="suffix"
            :min="min"
            :max="max"
            :invalid="invalid"
            fluid
            :pt="{ pcInputText: { root: { class: ['!h-14 !bg-field tabular-nums', icon && '!pl-16'] } } }"
        />
        <span v-if="icon" class="pointer-events-none absolute left-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[icon, 'size-5']" />
        </span>
    </div>
</template>
```
