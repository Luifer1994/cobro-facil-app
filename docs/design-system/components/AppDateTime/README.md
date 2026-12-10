# AppDateTime

Fecha/hora con un solo formato por variante. format: time | date | long | day | relative | datetime

**Archivo:** `starter/src/components/ui/display/AppDateTime.vue` · **Grupo:** Datos

## Uso

```vue
<AppDateTime :value="payment.recorded_at" format="time" />  <!-- time | date | long | day | relative | datetime -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | [String, Date] | `—` |  · obligatorio |
| `format` | String | `'datetime'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDateTime } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppDateTime.vue`

```vue
<script setup>
import { computed } from 'vue';
import { dayLabel, longDate, relative, shortDate, time } from '@/lib';

// Fecha/hora con un solo formato por variante. format: time | date | long | day | relative | datetime
const props = defineProps({
    value: { type: [String, Date], required: true },
    format: { type: String, default: 'datetime' },
});
const formats = {
    time: (v) => time(v),
    date: (v) => shortDate(v),
    long: (v) => longDate(v),
    day: (v) => dayLabel(v),
    relative: (v) => relative(v),
    datetime: (v) => `${dayLabel(v)}, ${time(v)}`,
};
const iso = computed(() => new Date(props.value).toISOString());
const text = computed(() => formats[props.format](iso.value));
</script>

<template>
    <time :datetime="iso" class="tabular-nums">{{ text }}</time>
</template>
```
