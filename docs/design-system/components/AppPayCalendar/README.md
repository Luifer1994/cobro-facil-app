# AppPayCalendar

Cómo paga el cliente en las últimas semanas: pagó, abono parcial, no pagó, sin cobro (domingo o festivo). visits: [{ date, state: 'paid' | 'partial' | 'missed' | 'off' }] en orden, de lunes a domingo.

**Archivo:** `starter/src/components/ui/cobro/AppPayCalendar.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppPayCalendar :visits="client.visits" weeks="5" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `visits` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPayCalendar } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppPayCalendar.vue`

```vue
<script setup>
// Cómo paga el cliente en las últimas semanas: pagó, abono parcial, no pagó, sin cobro (domingo o festivo).
// visits: [{ date, state: 'paid' | 'partial' | 'missed' | 'off' }] en orden, de lunes a domingo.
defineProps({ visits: { type: Array, required: true } });
const tone = { paid: 'bg-primary', partial: 'bg-primary-soft', missed: 'bg-danger/75', off: 'ring-1 ring-inset ring-border' };
const label = { paid: 'pagó', partial: 'abono parcial', missed: 'no pagó', off: 'sin cobro' };
</script>

<template>
    <div class="flex flex-col gap-2">
        <div class="grid max-w-75 grid-cols-7 gap-1" role="img" :aria-label="`${visits.filter((v) => v.state === 'paid').length} pagos de ${visits.length} días`">
            <span v-for="v in visits" :key="v.date" :class="['aspect-square rounded-md', tone[v.state] ?? 'bg-muted']" :title="`${v.date}: ${label[v.state] ?? ''}`" />
        </div>
        <div class="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span v-for="(l, k) in label" :key="k" class="flex items-center gap-1.5"><i :class="['size-2.5 rounded-[3px]', tone[k]]" />{{ l }}</span>
        </div>
    </div>
</template>
```
