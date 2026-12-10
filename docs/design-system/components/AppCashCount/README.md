# AppCashCount

Conteo de billetes y monedas colombianos. Muestra la diferencia contra lo que dice el sistema.

**Archivo:** `starter/src/components/ui/cobro/AppCashCount.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppCashCount v-model="conteo" :expected="liquidacion.debeEntregar" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `expected` | Number | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppCashCount } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppCashCount.vue`

```vue
<script setup>
import { computed } from 'vue';
import { money } from '@/lib';

// Conteo de billetes y monedas colombianos. Muestra la diferencia contra lo que dice el sistema.
const props = defineProps({ expected: { type: Number, required: true } });
const count = defineModel({ type: Object, default: () => ({ 100000: 0, 50000: 0, 20000: 0, 10000: 0, 5000: 0, 2000: 0, 1000: 0, coins: 0 }) });
const bills = [[100000, '#7a5aa6'], [50000, '#8e3b8f'], [20000, '#e07b39'], [10000, '#c0392b'], [5000, '#8a6d3b'], [2000, '#3b82c4'], [1000, '#c9a227']];
const total = computed(() => bills.reduce((s, [v]) => s + v * (count.value[v] ?? 0), 0) + (count.value.coins ?? 0));
const diff = computed(() => total.value - props.expected);
const step = (v, d) => (count.value = { ...count.value, [v]: Math.max(0, (count.value[v] ?? 0) + d) });
</script>

<template>
    <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between"><span class="font-bold">Contado</span><b class="font-display text-2xl tabular-nums">{{ money(total) }}</b></div>
        <div class="grid gap-2 sm:grid-cols-2">
            <div v-for="[v, c] in bills" :key="v" class="flex items-center gap-2.5 rounded-2xl bg-background p-2">
                <span class="grid h-6.5 w-11.5 place-items-center rounded-md text-[10.5px] font-extrabold text-white" :style="{ background: c }">{{ v / 1000 }} mil</span>
                <span class="text-sm tabular-nums text-muted-foreground">{{ money(v * (count[v] ?? 0)) }}</span>
                <span class="ml-auto flex items-center gap-1.5">
                    <button type="button" class="grid size-7 place-items-center rounded-full bg-card" :aria-label="`Quitar un billete de ${v / 1000} mil`" @click="step(v, -1)"><span class="icon-[solar--minus-circle-linear]" /></button>
                    <b class="w-6 text-center tabular-nums">{{ count[v] ?? 0 }}</b>
                    <button type="button" class="grid size-7 place-items-center rounded-full bg-card" :aria-label="`Agregar un billete de ${v / 1000} mil`" @click="step(v, 1)"><span class="icon-[solar--add-circle-linear]" /></button>
                </span>
            </div>
        </div>
        <p :class="['flex items-center gap-3 rounded-2xl px-4 py-3.5 font-bold', diff === 0 ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger']" role="status">
            <template v-if="diff === 0">Cuadra exacto. Puedes cerrar la liquidación.</template>
            <template v-else>{{ diff < 0 ? 'Faltan' : 'Sobran' }} {{ money(Math.abs(diff)) }} contra lo que dice el sistema</template>
        </p>
    </div>
</template>
```
