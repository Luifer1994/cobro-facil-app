# AppInstallments

Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida, hoy (borde).

**Archivo:** `starter/src/components/ui/cobro/AppInstallments.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppInstallments :cuotas="loan.cuotas" :today="today" @select="openInstallment" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `cuotas` | Array | `—` |  · obligatorio |
| `today` | String | `() => dateKey(new Date())` |  |

**Eventos:** `select`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInstallments } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppInstallments.vue`

```vue
<script setup>
import { dateKey, parseDate } from '@/lib/loan';

// Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida, hoy (borde).
const props = defineProps({ cuotas: { type: Array, required: true }, today: { type: String, default: () => dateKey(new Date()) } });
defineEmits(['select']);
const label = (f) => parseDate(f).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
const state = (q) => (q.pagado >= q.valor ? 'paid' : q.fecha < props.today ? 'late' : q.pagado ? 'partial' : 'pending');
const tone = { paid: 'bg-primary-soft text-primary-soft-foreground', late: 'bg-warning-soft text-warning', partial: 'bg-muted', pending: 'bg-muted text-muted-foreground' };
</script>

<template>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
        <button
            v-for="q in cuotas"
            :key="q.n"
            type="button"
            :class="['flex h-13 flex-col items-center justify-center rounded-xl text-[11px] leading-tight tabular-nums', tone[state(q)], q.fecha === today && 'ring-2 ring-foreground ring-inset']"
            :style="state(q) === 'partial' ? { background: `linear-gradient(to top, var(--primary-soft) ${(q.pagado / q.valor) * 100}%, var(--muted) 0)` } : undefined"
            :aria-label="`Cuota ${q.n}, ${label(q.fecha)}`"
            @click="$emit('select', q)"
        >
            <b class="text-[13px]">{{ q.n }}</b>{{ label(q.fecha) }}
        </button>
    </div>
</template>
```
