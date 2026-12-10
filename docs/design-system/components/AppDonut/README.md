# AppDonut

Cartera por estado: anillo con el total al centro y leyenda con cifras. data: [{ label, value, count?, color }]

**Archivo:** `starter/src/components/ui/cobro/AppDonut.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppDonut :data="cartera" center-label="clientes" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `data` | Array | `—` |  · obligatorio |
| `centerValue` | [String, Number] | `''` |  |
| `centerLabel` | String | `''` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDonut } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppDonut.vue`

```vue
<script setup>
import { computed } from 'vue';
import { money } from '@/lib';

// Cartera por estado: anillo con el total al centro y leyenda con cifras. data: [{ label, value, count?, color }]
const props = defineProps({ data: { type: Array, required: true }, centerValue: { type: [String, Number], default: '' }, centerLabel: { type: String, default: '' } });
const R = 54, C = 2 * Math.PI * R;
const total = computed(() => props.data.reduce((s, d) => s + d.value, 0) || 1);
const arcs = computed(() => { let off = 0; return props.data.map((d) => { const len = (d.value / total.value) * C; const a = { ...d, len, off }; off += len; return a; }); });
</script>

<template>
    <div class="flex flex-wrap items-center gap-5">
        <svg viewBox="0 0 140 140" class="size-35 shrink-0" role="img" :aria-label="data.map((d) => `${d.label}: ${money(d.value)}`).join(', ')">
            <circle cx="70" cy="70" :r="R" fill="none" class="stroke-muted" stroke-width="18" />
            <circle v-for="a in arcs" :key="a.label" cx="70" cy="70" :r="R" fill="none" :stroke="a.color" stroke-width="18" :stroke-dasharray="`${a.len - 2} ${C}`" :stroke-dashoffset="-a.off" transform="rotate(-90 70 70)" />
            <text x="70" y="68" text-anchor="middle" class="fill-foreground font-display text-[17px] font-bold">{{ centerValue }}</text>
            <text x="70" y="86" text-anchor="middle" class="fill-muted-foreground text-[11px]">{{ centerLabel }}</text>
        </svg>
        <ul class="flex min-w-0 flex-1 flex-col gap-2 text-sm">
            <li v-for="d in data" :key="d.label" class="flex items-center gap-2"><i class="size-2.5 shrink-0 rounded-[3px]" :style="{ background: d.color }" />{{ d.label }}<span v-if="d.count" class="text-muted-foreground">· {{ d.count }}</span><b class="ml-auto tabular-nums">{{ money(d.value) }}</b></li>
        </ul>
    </div>
</template>
```
