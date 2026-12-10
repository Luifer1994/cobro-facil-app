# AppMoney

Cifra en pesos sin decimales ($ 12.500). Respeta el "ojo" global (uiStore.hideAmounts). size: sm | md | lg | display · short: forma corta ($48,2 M) · sign: +/− según el valor.

**Archivo:** `starter/src/components/ui/display/AppMoney.vue` · **Grupo:** Datos

## Uso

```vue
<AppMoney :value="loan.saldo" size="xl" />  <!-- "$ 450.000" -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | Number | `0` |  |
| `size` | String | `'md'` |  |
| `short` | Boolean | `false` |  |
| `sign` | Boolean | `false` |  |
| `alwaysVisible` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppMoney } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppMoney.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useUiStore } from '@/store';
import { money, moneyShort } from '@/lib';

// Cifra en pesos sin decimales ($ 12.500). Respeta el "ojo" global (uiStore.hideAmounts).
// size: sm | md | lg | display · short: forma corta ($48,2 M) · sign: +/− según el valor.
const props = defineProps({
    value: { type: Number, default: 0 },
    size: { type: String, default: 'md' },
    short: Boolean,
    sign: Boolean,
    alwaysVisible: Boolean,
});
const ui = useUiStore();
const sizes = { sm: 'text-body-sm', md: 'text-body', lg: 'text-heading-md', display: 'text-display-md font-light' };
const hidden = computed(() => ui.hideAmounts && !props.alwaysVisible);
const text = computed(() => {
    const base = (props.short ? moneyShort : money)(Math.abs(props.value));
    if (!props.sign || props.value === 0) return props.value < 0 ? `−${base}` : base;
    return `${props.value > 0 ? '+' : '−'}${base}`;
});
</script>

<template>
    <span :class="['tabular-nums whitespace-nowrap', sizes[size]]">
        <template v-if="hidden"><span aria-hidden="true">$ ••••••</span><span class="sr-only">Cifra oculta</span></template>
        <template v-else>{{ text }}</template>
    </span>
</template>
```
