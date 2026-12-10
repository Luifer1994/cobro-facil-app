# AppPayMethod

Medio de pago como tarjeta-opción. methods sale de la configuración del negocio (Efectivo, Nequi, Bancolombia…).

**Archivo:** `starter/src/components/ui/cobro/AppPayMethod.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppPayMethod v-model="form.metodo" :methods="tenant.paymentMethods" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `methods` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPayMethod } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppPayMethod.vue`

```vue
<script setup>
// Medio de pago como tarjeta-opción. methods sale de la configuración del negocio (Efectivo, Nequi, Bancolombia…).
const model = defineModel({ type: String, default: 'efectivo' });
defineProps({ methods: { type: Array, required: true } }); // [{ id, label, short, bg, fg }]
</script>

<template>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Medio de pago">
        <button
            v-for="m in methods"
            :key="m.id"
            type="button"
            role="radio"
            :aria-checked="model === m.id"
            :class="['flex items-center gap-2.5 rounded-2xl p-2.5 text-left text-sm font-bold ring-inset transition', model === m.id ? 'bg-primary-soft ring-2 ring-primary' : 'bg-card ring-[1.5px] ring-border']"
            @click="model = m.id"
        >
            <span class="grid size-9 place-items-center rounded-[11px] text-xs font-extrabold" :style="{ background: m.bg, color: m.fg }">{{ m.short }}</span>{{ m.label }}
        </button>
    </div>
</template>
```
