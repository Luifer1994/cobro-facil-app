# AppNumber

Número entero con separador de miles es-CO (12.500). unit opcional: "cuotas", "clientes", "visitas".

**Archivo:** `starter/src/components/ui/display/AppNumber.vue` · **Grupo:** Datos

## Uso

```vue
<AppNumber :value="186" unit="clientes" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | Number | `0` |  |
| `unit` | String | `undefined` |  |
| `size` | String | `'md'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppNumber } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppNumber.vue`

```vue
<script setup>
import { computed } from 'vue';
import { number } from '@/lib';

// Número entero con separador de miles es-CO (12.500). unit opcional: "cuotas", "clientes", "visitas".
const props = defineProps({
    value: { type: Number, default: 0 },
    unit: { type: String, default: undefined },
    size: { type: String, default: 'md' },
});
const sizes = { sm: 'text-body-sm', md: 'text-body', lg: 'text-heading-md', display: 'text-display-md font-light' };
const text = computed(() => number(props.value));
</script>

<template>
    <span :class="['tabular-nums whitespace-nowrap', sizes[size]]">
        {{ text }}<span v-if="unit" class="ms-1 text-[0.8em] text-muted-foreground">{{ unit }}</span>
    </span>
</template>
```
