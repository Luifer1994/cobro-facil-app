# AppEmptyPreset

Estado vacío por nombre: <AppEmptyPreset name="trips" />. El slot es la acción.

**Archivo:** `starter/src/components/ui/feedback/AppEmptyPreset.vue` · **Grupo:** Feedback

## Uso

```vue
<AppEmptyPreset name="loans"><AppButtonNewLoan :to="{ name: 'new-loan' }" /></AppEmptyPreset>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `name` | String | `—` |  · obligatorio |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppEmptyPreset } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppEmptyPreset.vue`

```vue
<script setup>
import AppEmpty from '@/components/ui/feedback/AppEmpty.vue';
import { emptyPresets } from '@/components/ui/feedback/feedbackPresets';

// Estado vacío por nombre: <AppEmptyPreset name="trips" />. El slot es la acción.
defineOptions({ inheritAttrs: false });
defineProps({ name: { type: String, required: true } });
</script>

<template>
    <AppEmpty v-bind="{ ...emptyPresets[name], ...$attrs }"><slot /></AppEmpty>
</template>
```
