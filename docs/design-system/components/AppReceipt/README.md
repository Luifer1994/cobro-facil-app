# AppReceipt

Recibo de 58 mm: el mismo para WhatsApp (se exporta como imagen) y para la impresora térmica Bluetooth (ESC/POS). receipt: { business, nit, number, date, client, loanId, lines: [{ label, value }], total, method, saldo, paid, count, next, collector }

**Archivo:** `starter/src/components/ui/cobro/AppReceipt.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppReceipt :payment="payment" @share="shareWhatsApp" @print="printBluetooth" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `receipt` | Object | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppReceipt } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppReceipt.vue`

```vue
<script setup>
import { money } from '@/lib';

// Recibo de 58 mm: el mismo para WhatsApp (se exporta como imagen) y para la impresora térmica Bluetooth (ESC/POS).
// receipt: { business, nit, number, date, client, loanId, lines: [{ label, value }], total, method, saldo, paid, count, next, collector }
defineProps({ receipt: { type: Object, required: true } });
</script>

<template>
    <div class="relative flex max-w-[340px] flex-col gap-2 rounded-md bg-[#fffef9] px-4.5 pb-5.5 pt-4.5 font-mono text-[13px] text-[#1a1a1a]">
        <p class="text-center"><b>{{ receipt.business }}</b><br />NIT {{ receipt.nit }}</p>
        <hr class="border-dashed border-[#999]" />
        <p class="flex justify-between"><span>Recibo</span><span>{{ receipt.number }}</span></p>
        <p class="flex justify-between"><span>Fecha</span><span>{{ receipt.date }}</span></p>
        <p class="flex justify-between"><span>Cliente</span><span>{{ receipt.client }}</span></p>
        <hr class="border-dashed border-[#999]" />
        <p v-for="l in receipt.lines" :key="l.label" class="flex justify-between"><span>{{ l.label }}</span><span>{{ money(l.value) }}</span></p>
        <p class="flex justify-between font-bold"><span>TOTAL PAGADO</span><span>{{ money(receipt.total) }}</span></p>
        <p class="flex justify-between"><span>Medio</span><span>{{ receipt.method }}</span></p>
        <hr class="border-dashed border-[#999]" />
        <p class="flex justify-between"><span>Saldo</span><span>{{ money(receipt.saldo) }}</span></p>
        <p class="flex justify-between"><span>Cuotas pagadas</span><span>{{ receipt.paid }} de {{ receipt.count }}</span></p>
        <p class="text-center">Cobró: {{ receipt.collector }}<br />¡Gracias por su pago!</p>
    </div>
</template>
```
