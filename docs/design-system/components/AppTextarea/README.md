# AppTextarea

Texto largo (nota del no pago, nota de la liquidación, dirección detallada) con contador.

**Archivo:** `starter/src/components/ui/inputs/AppTextarea.vue` · **Grupo:** Formularios

## Uso

```vue
<AppTextarea v-model="note" :maxlength="200" show-count />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `maxlength` | Number | `300` |  |
| `rows` | Number | `3` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTextarea } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppTextarea.vue`

```vue
<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';

// Texto largo (nota del no pago, nota de la liquidación, dirección detallada) con contador.
defineOptions({ inheritAttrs: false });
defineProps({ maxlength: { type: Number, default: 300 }, rows: { type: Number, default: 3 } });
</script>

<template>
    <AppInput v-bind="$attrs" type="textarea" :rows="rows" :maxlength="maxlength" show-count />
</template>
```
