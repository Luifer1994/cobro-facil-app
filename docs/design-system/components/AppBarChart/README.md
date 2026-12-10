# AppBarChart

Barras redondeadas: la mayor es primary (barra activa), el resto chart-idle. Valores sobre cada barra. data: [{ label, value }]

**Archivo:** `starter/src/components/ui/display/AppBarChart.vue` · **Grupo:** Datos

## Uso

```vue
<AppBarChart :data="recaudo" value-key="recaudado" goal-key="meta" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `data` | Array | `—` |  · obligatorio |
| `height` | Number | `180` |  |
| `suffix` | String | `''` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBarChart } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppBarChart.vue`

```vue
<script setup>
import { computed } from 'vue';

// Barras redondeadas: la mayor es primary (barra activa), el resto chart-idle. Valores sobre cada barra.
// data: [{ label, value }]
const props = defineProps({ data: { type: Array, required: true }, height: { type: Number, default: 180 }, suffix: { type: String, default: '' } });
const max = computed(() => Math.max(...props.data.map((d) => d.value), 1));
</script>

<template>
    <div class="flex items-end gap-2" :style="{ height: `${height}px` }" role="img" :aria-label="data.map((d) => `${d.label}: ${d.value}`).join(', ')">
        <div v-for="item in data" :key="item.label" class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
            <span class="text-caption font-semibold tabular-nums">{{ item.value }}</span>
            <span
                :class="['w-full max-w-10 rounded-t-md rounded-b-xs', item.value === max ? 'bg-chart-active' : 'bg-chart-idle']"
                :style="{ height: `calc(${(item.value / max) * 100}% - 44px)` }"
            />
            <span class="text-caption text-muted-foreground">{{ item.label }}{{ suffix }}</span>
        </div>
    </div>
</template>
```
