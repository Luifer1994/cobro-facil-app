# AppLoanStatus

Estado del crédito o de la cuota con palabra + punto (nunca color solo). Textos y tonos en loanStatus.js.

**Archivo:** `starter/src/components/ui/cobro/AppLoanStatus.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppLoanStatus :status="loan.estado" />  <!-- textos y tonos en loanStatus.js -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `status` | String | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLoanStatus } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppLoanStatus.vue`

```vue
<script setup>
import AppBadge from '@/components/ui/display/AppBadge.vue';
import { loanStatus } from '@/components/ui/cobro/loanStatus';

// Estado del crédito o de la cuota con palabra + punto (nunca color solo). Textos y tonos en loanStatus.js.
const props = defineProps({ status: { type: String, required: true } });
</script>

<template>
    <AppBadge :label="loanStatus[props.status]?.label ?? props.status" :tone="loanStatus[props.status]?.tone ?? 'neutral'" dot />
</template>
```
