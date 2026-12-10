# AppKeypad

Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000).

**Archivo:** `starter/src/components/ui/cobro/AppKeypad.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppKeypad v-model="amount" :quick="[{ label: 'Lo de hoy', value: loan.dueToday }]" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `quick` | Array | `() => []` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppKeypad } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppKeypad.vue`

```vue
<script setup>
import { money } from '@/lib';

// Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000).
const model = defineModel({ type: Number, default: 0 });
defineProps({ quick: { type: Array, default: () => [] } }); // [{ label: 'Lo de hoy', value: 50000 }]
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'];
const press = (k) => {
    const s = String(model.value || '');
    const next = k === 'del' ? s.slice(0, -1) : (s + k).replace(/^0+/, '');
    model.value = Number(next.slice(0, 9) || 0);
};
</script>

<template>
    <div class="flex flex-col gap-3">
        <p class="text-center font-display text-[44px] font-bold leading-none tabular-nums tracking-tight" aria-live="polite">{{ money(model) }}</p>
        <div v-if="quick.length" class="flex flex-wrap justify-center gap-2">
            <button v-for="q in quick" :key="q.label" type="button" class="h-8 rounded-full bg-muted px-3 text-sm font-semibold" @click="model = q.value">{{ q.label }}</button>
        </div>
        <div class="grid grid-cols-3 gap-2 rounded-3xl bg-muted p-2">
            <button v-for="k in keys" :key="k" type="button" class="h-14 rounded-2xl bg-card font-display text-2xl font-semibold active:bg-muted" :aria-label="k === 'del' ? 'Borrar' : k" @click="press(k)">
                <span v-if="k === 'del'" class="icon-[solar--backspace-linear] size-6" />
                <template v-else>{{ k }}</template>
            </button>
        </div>
    </div>
</template>
```
