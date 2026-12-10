# AppInputMoney

Pesos colombianos: "$ 12.500" mientras escribe, sin decimales (en Colombia no se usan). v-model guarda el número entero (12500).

**Archivo:** `starter/src/components/ui/inputs/AppInputMoney.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputMoney v-model="form.monto" :max="user.loanCap" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `max` | Number | `99999999` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputMoney } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputMoney.vue`

```vue
<script setup>
import AppInputNumber from '@/components/ui/inputs/AppInputNumber.vue';
import { icons } from '@/components/ui/icons';

// Pesos colombianos: "$ 12.500" mientras escribe, sin decimales (en Colombia no se usan).
// v-model guarda el número entero (12500).
defineOptions({ inheritAttrs: false });
defineProps({ max: { type: Number, default: 99999999 } });
</script>

<template>
    <AppInputNumber v-bind="$attrs" prefix="$ " :decimals="0" :min="0" :max="max" :icon="$attrs.icon ?? icons.money" inputmode="numeric" />
</template>
```
