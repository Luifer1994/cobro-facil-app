# AppTimePicker

Hora (horario de ruta, recordatorios): AppDatePicker en modo solo hora, formato 12 h.

**Archivo:** `starter/src/components/ui/inputs/AppTimePicker.vue` · **Grupo:** Formularios

## Uso

```vue
<AppTimePicker v-model="settings.routeStart" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTimePicker } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppTimePicker.vue`

```vue
<script setup>
import AppDatePicker from '@/components/ui/inputs/AppDatePicker.vue';

// Hora (horario de ruta, recordatorios): AppDatePicker en modo solo hora, formato 12 h.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppDatePicker v-bind="$attrs" time-only />
</template>
```
