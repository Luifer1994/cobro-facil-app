# AppKeyValue

Lista etiqueta → valor (condiciones del crédito, recibo, ficha del cliente). items: [{ label, value, icon?, strong? }] · slot #value-<index> para valores ricos (AppMoney, AppBadge…).

**Archivo:** `starter/src/components/ui/display/AppKeyValue.vue` · **Grupo:** Datos

## Uso

```vue
<AppKeyValue :items="[{ label: 'Prestado', value: money(loan.monto) }]" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |
| `divided` | Boolean | `true` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppKeyValue } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppKeyValue.vue`

```vue
<script setup>
// Lista etiqueta → valor (condiciones del crédito, recibo, ficha del cliente).
// items: [{ label, value, icon?, strong? }] · slot #value-<index> para valores ricos (AppMoney, AppBadge…).
defineProps({
    items: { type: Array, required: true },
    divided: { type: Boolean, default: true },
});
</script>

<template>
    <dl class="flex flex-col">
        <div
            v-for="(item, index) in items"
            :key="item.label"
            :class="['flex items-center justify-between gap-4 py-3', divided && index > 0 && 'border-t border-border']"
        >
            <dt class="flex min-w-0 items-center gap-2 text-body-sm text-muted-foreground">
                <span v-if="item.icon" :class="[item.icon, 'size-4 shrink-0']" aria-hidden="true" />
                <span class="truncate">{{ item.label }}</span>
            </dt>
            <dd :class="['text-end text-body-sm tabular-nums', item.strong ? 'font-semibold text-foreground' : 'text-foreground']">
                <slot :name="`value-${index}`" :item="item">{{ item.value }}</slot>
            </dd>
        </div>
    </dl>
</template>
```
