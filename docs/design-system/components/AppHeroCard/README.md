# AppHeroCard

La caja del día en bóveda esmeralda: cifra principal, meta con barra oro y desglose. Una por pantalla.

**Archivo:** `starter/src/components/ui/cobro/AppHeroCard.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppHeroCard label="Recaudado hoy" :value="kpi.recaudado" :goal="kpi.meta" :split="desglose" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |
| `value` | Number | `—` |  · obligatorio |
| `goal` | Number | `undefined` |  |
| `note` | String | `undefined` |  |
| `split` | Array | `() => []` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppHeroCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppHeroCard.vue`

```vue
<script setup>
import { computed } from 'vue';
import { money } from '@/lib';

// La caja del día en bóveda esmeralda: cifra principal, meta con barra oro y desglose. Una por pantalla.
const props = defineProps({ label: String, value: { type: Number, required: true }, goal: Number, note: String, split: { type: Array, default: () => [] } });
const pct = computed(() => (props.goal ? Math.min(100, Math.round((props.value / props.goal) * 100)) : null));
</script>

<template>
    <section class="relative flex flex-col gap-4 overflow-hidden rounded-3xl bg-hero p-5.5 text-hero-foreground">
        <span class="pointer-events-none absolute -right-10 -top-10 size-45 rounded-full border-[22px] border-accent opacity-[.12]" aria-hidden="true" />
        <div class="flex flex-col gap-1.5">
            <span class="text-sm text-hero-muted">{{ label }}</span>
            <span class="font-display text-4xl font-bold leading-none tracking-tight tabular-nums">{{ money(value) }}</span>
            <span v-if="note || goal" class="text-sm text-hero-muted">{{ note ?? `de una meta de ${money(goal)}` }}</span>
        </div>
        <div v-if="pct !== null" class="h-2 overflow-hidden rounded-full bg-hero-line"><i class="block h-full rounded-full bg-accent" :style="{ width: pct + '%' }" /></div>
        <div v-if="split.length" class="grid gap-px overflow-hidden rounded-2xl bg-hero-line" :style="{ gridTemplateColumns: `repeat(${split.length}, minmax(0,1fr))` }">
            <div v-for="s in split" :key="s.label" class="flex flex-col gap-0.5 bg-hero px-3.5 py-3"><span class="text-xs text-hero-muted">{{ s.label }}</span><b class="font-display text-[17px] tabular-nums whitespace-nowrap">{{ money(s.value) }}</b></div>
        </div>
        <slot />
    </section>
</template>
```
