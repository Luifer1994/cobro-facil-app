# AppQrCard

El QR del medio de pago que subió el negocio (imagen descargada de Nequi, Bancolombia…) con el valor a pagar.

**Archivo:** `starter/src/components/ui/cobro/AppQrCard.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppQrCard :method="nequi" :amount="dueToday" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `method` | Object | `—` |  · obligatorio |
| `amount` | Number | `0` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppQrCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppQrCard.vue`

```vue
<script setup>
import { money } from '@/lib';

// El QR del medio de pago que subió el negocio (imagen descargada de Nequi, Bancolombia…) con el valor a pagar.
defineProps({ method: { type: Object, required: true }, amount: { type: Number, default: 0 } });
</script>

<template>
    <div class="flex flex-col items-center gap-2 text-center">
        <div class="grid w-full max-w-60 place-items-center rounded-2xl bg-white p-3.5"><img :src="method.qr_url" :alt="`QR de ${method.label}`" class="w-full" /></div>
        <b class="font-display text-2xl tabular-nums">{{ money(amount) }}</b>
        <span class="text-sm text-muted-foreground">{{ method.label }} · {{ method.account }}</span>
    </div>
</template>
```
