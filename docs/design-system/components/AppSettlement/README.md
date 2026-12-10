# AppSettlement

Ecuación de la liquidación: base + cobrado + recargas − préstamos − gastos = debe entregar.

**Archivo:** `starter/src/components/ui/cobro/AppSettlement.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppSettlement :settlement="liquidacion" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `settlement` | Object | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSettlement } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppSettlement.vue`

```vue
<script setup>
import { computed } from 'vue';
import { money } from '@/lib';

// Ecuación de la liquidación: base + cobrado + recargas − préstamos − gastos = debe entregar.
const props = defineProps({ settlement: { type: Object, required: true } }); // { base, cobrado, recargas, prestado, gastos }
const total = computed(() => { const s = props.settlement; return s.base + s.cobrado + (s.recargas ?? 0) - s.prestado - s.gastos; });
const rows = computed(() => [
    ['◦', 'Base con la que salió', props.settlement.base, 'bg-muted'],
    ['+', 'Cobrado en efectivo', props.settlement.cobrado, 'bg-primary-soft text-primary-soft-foreground'],
    ['+', 'Recargas de base', props.settlement.recargas ?? 0, 'bg-primary-soft text-primary-soft-foreground'],
    ['−', 'Préstamos entregados en efectivo', props.settlement.prestado, 'bg-danger-soft text-danger'],
    ['−', 'Gastos', props.settlement.gastos, 'bg-danger-soft text-danger'],
]);
defineExpose({ total });
</script>

<template>
    <div class="flex flex-col">
        <div v-for="[op, label, value, tone] in rows" :key="label" class="flex items-center gap-3 border-b border-dashed border-border py-2.5">
            <span :class="['grid size-6.5 place-items-center rounded-full font-extrabold', tone]">{{ op }}</span>{{ label }}<b class="ml-auto tabular-nums">{{ money(value) }}</b>
        </div>
        <div class="flex items-center gap-3 py-2.5">
            <span class="grid size-6.5 place-items-center rounded-full bg-foreground font-extrabold text-background">=</span>Debe entregar<b class="ml-auto font-display text-2xl tabular-nums">{{ money(total) }}</b>
        </div>
    </div>
</template>
```
