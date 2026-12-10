# AppTrendChip

Tendencia: flecha + porcentaje + palabra. Nunca color solo.

**Archivo:** `starter/src/components/ui/display/AppTrendChip.vue` · **Grupo:** Datos

## Uso

```vue
<AppTrendChip :value="4.2" text="vs. semana pasada" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | Number | `—` |  · obligatorio |
| `text` | String | `'vs. ayer'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTrendChip } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppTrendChip.vue`

```vue
<script setup>
import { pct } from '@/lib';

// Tendencia: flecha + porcentaje + palabra. Nunca color solo.
defineProps({ value: { type: Number, required: true }, text: { type: String, default: 'vs. ayer' } });
</script>

<template>
    <span
        :class="[
            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold',
            value >= 0 ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger',
        ]"
    >
        <span :class="[value >= 0 ? 'icon-[solar--arrow-right-up-linear]' : 'icon-[solar--arrow-right-down-linear]', 'size-4']" aria-hidden="true" />
        <span class="tabular-nums">{{ pct(value) }}</span>
        <span class="font-normal">{{ text }}</span>
    </span>
</template>
```
