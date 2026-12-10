# AppPaymentSplit

Muestra en vivo cómo se reparte un pago: atrasadas → hoy → abono a las siguientes.

**Archivo:** `starter/src/components/ui/cobro/AppPaymentSplit.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppPaymentSplit :cuotas="loan.cuotas" :amount="amount" :today="settings.today" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `cuotas` | Array | `—` |  · obligatorio |
| `amount` | Number | `0` |  |
| `today` | String | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPaymentSplit } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppPaymentSplit.vue`

```vue
<script setup>
import { computed } from 'vue';
import { apply, status } from '@/lib/loan';
import { money } from '@/lib';

// Muestra en vivo cómo se reparte un pago: atrasadas → hoy → abono a las siguientes.
const props = defineProps({ cuotas: { type: Array, required: true }, amount: { type: Number, default: 0 }, today: { type: String, required: true } });
const result = computed(() => apply(props.cuotas, props.amount, props.today));
const after = computed(() => status(result.value.cuotas, props.today));
const tag = { atrasada: ['Cuota atrasada', 'bg-warning-soft text-warning'], hoy: ['Cuota de hoy', 'bg-accent-soft text-accent-soft-foreground'], adelanto: ['Abono a la siguiente', 'bg-primary-soft text-primary-soft-foreground'] };
</script>

<template>
    <div class="flex flex-col gap-2.5">
        <div v-for="d in result.detalle" :key="d.n" class="flex items-center justify-between gap-2 text-sm">
            <span class="flex items-center gap-2"><span :class="['rounded-full px-2.5 py-0.5 text-xs font-bold', tag[d.tipo][1]]">{{ tag[d.tipo][0] }}</span><span class="text-muted-foreground">#{{ d.n }}{{ d.completa ? '' : ' · parcial' }}</span></span>
            <b class="tabular-nums">{{ money(d.aplica) }}</b>
        </div>
        <p v-if="!result.detalle.length" class="text-sm text-muted-foreground">Escribe el valor que te entregó el cliente.</p>
        <div class="flex justify-between text-sm"><span class="text-muted-foreground">Saldo después del pago</span><b class="tabular-nums">{{ money(after.saldo) }}</b></div>
    </div>
</template>
```
