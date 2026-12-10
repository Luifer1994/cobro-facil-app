# AppLineChart

Tendencia (utilidad por mes, cartera). data: [{ label, value }]. El último punto va en oro. sparkline: sin etiquetas, para indicadores pequeños.

**Archivo:** `starter/src/components/ui/cobro/AppLineChart.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppLineChart :data="utilidad" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `data` | Array | `—` |  · obligatorio |
| `height` | Number | `180` |  |
| `sparkline` | Boolean | `false` |  |
| `format` | Function | `(v) => v` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLineChart } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppLineChart.vue`

```vue
<script setup>
import { computed } from 'vue';

// Tendencia (utilidad por mes, cartera). data: [{ label, value }]. El último punto va en oro.
// sparkline: sin etiquetas, para indicadores pequeños.
const props = defineProps({ data: { type: Array, required: true }, height: { type: Number, default: 180 }, sparkline: Boolean, format: { type: Function, default: (v) => v } });
const W = 520;
const pts = computed(() => {
    const vals = props.data.map((d) => d.value), max = Math.max(...vals), min = props.sparkline ? Math.min(...vals) : 0;
    const pad = props.sparkline ? 4 : 28;
    return props.data.map((d, i) => ({ ...d, x: 20 + (i * (W - 40)) / Math.max(1, props.data.length - 1), y: props.height - pad - ((d.value - min) / (max - min || 1)) * (props.height - pad - 16) }));
});
const line = computed(() => pts.value.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' '));
</script>

<template>
    <svg :viewBox="`0 0 ${W} ${height}`" class="block w-full overflow-visible" role="img" :aria-label="data.map((d) => `${d.label}: ${format(d.value)}`).join(', ')">
        <path v-if="!sparkline" :d="`${line} L ${pts.at(-1).x} ${height - 28} L 20 ${height - 28} Z`" class="fill-primary/12" />
        <path :d="line" fill="none" class="stroke-chart-1" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        <template v-if="!sparkline">
            <g v-for="(p, i) in pts" :key="p.label">
                <circle :cx="p.x" :cy="p.y" :r="i === pts.length - 1 ? 6 : 3.5" :class="i === pts.length - 1 ? 'fill-chart-2' : 'fill-chart-1'" class="stroke-card" stroke-width="2" />
                <text :x="p.x" :y="height - 6" text-anchor="middle" class="fill-muted-foreground text-[11px] font-semibold">{{ p.label }}</text>
                <text :x="p.x" :y="p.y - 12" text-anchor="middle" class="fill-foreground text-[11px] font-semibold">{{ format(p.value) }}</text>
            </g>
        </template>
    </svg>
</template>
```
