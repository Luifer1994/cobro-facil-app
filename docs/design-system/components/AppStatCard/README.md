# AppStatCard

Cifra de resumen: etiqueta (body-sm, muted) + valor (display) + tendencia o ícono. tone: card | primary (la cifra protagonista de la fila)

**Archivo:** `starter/src/components/ui/display/AppStatCard.vue` · **Grupo:** Datos

## Uso

```vue
<AppStatCard label="En la calle" icon="hand-coins" tone="brand" :value="kpi.cartera" compact :trend="4.2" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `value` | [String, Number] | `—` |  · obligatorio |
| `icon` | String | `undefined` |  |
| `trend` | Number | `undefined` |  |
| `trendText` | String | `undefined` |  |
| `tone` | String | `'card'` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppStatCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppStatCard.vue`

```vue
<script setup>
import AppTrendChip from '@/components/ui/display/AppTrendChip.vue';

// Cifra de resumen: etiqueta (body-sm, muted) + valor (display) + tendencia o ícono.
// tone: card | primary (la cifra protagonista de la fila)
defineProps({
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    icon: { type: String, default: undefined },
    trend: { type: Number, default: undefined },
    trendText: { type: String, default: undefined },
    tone: { type: String, default: 'card' },
});
</script>

<template>
    <div :class="['flex min-w-0 flex-col gap-3 rounded-xl p-5 shadow-card', tone === 'primary' ? 'bg-primary text-primary-foreground' : 'bg-card']">
        <div class="flex items-center justify-between gap-2">
            <span :class="['truncate text-body-sm', tone === 'primary' ? 'opacity-75' : 'text-muted-foreground']">{{ label }}</span>
            <span v-if="icon" :class="['grid size-10 shrink-0 place-items-center rounded-full', tone === 'primary' ? 'bg-primary-foreground text-primary' : 'bg-muted']">
                <span :class="[icon, 'size-5']" aria-hidden="true" />
            </span>
        </div>
        <span class="text-display-md tabular-nums">{{ value }}</span>
        <AppTrendChip v-if="trend !== undefined" :value="trend" :text="trendText" class="self-start" />
        <slot />
    </div>
</template>
```
