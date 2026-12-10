# AppPlanCard

Plan del negocio (SaaS, igual que Blyfast). plan: { id, name, price, features[], recommended? }

**Archivo:** `starter/src/components/ui/cobro/AppPlanCard.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppPlanCard :plan="plan" :current="tenant.plan === plan.id" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `plan` | Object | `—` |  · obligatorio |
| `current` | Boolean | `false` |  |

**Eventos:** `select`

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPlanCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppPlanCard.vue`

```vue
<script setup>
import { money } from '@/lib';

// Plan del negocio (SaaS, igual que Blyfast). plan: { id, name, price, features[], recommended? }
defineProps({ plan: { type: Object, required: true }, current: Boolean });
defineEmits(['select']);
</script>

<template>
    <div :class="['flex min-w-0 flex-col gap-3.5 rounded-3xl bg-card p-5.5 ring-inset', current ? 'ring-[2.5px] ring-primary' : 'ring-[1.5px] ring-border']">
        <div class="flex items-center justify-between gap-2"><b class="font-display text-xl">{{ plan.name }}</b><span v-if="plan.recommended" class="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary-soft-foreground">Recomendado</span></div>
        <p><span class="font-display text-3xl font-semibold tabular-nums">{{ money(plan.price) }}</span> <span class="text-sm text-muted-foreground">/ mes</span></p>
        <ul class="flex flex-col gap-2 text-sm"><li v-for="f in plan.features" :key="f" class="flex gap-2"><span class="icon-[solar--check-circle-linear] mt-0.5 size-4.5 shrink-0 text-primary" />{{ f }}</li></ul>
        <slot><button type="button" :class="['mt-1 h-12 rounded-full font-bold', current ? 'bg-primary text-primary-foreground' : 'ring-[1.5px] ring-inset ring-border']" @click="$emit('select', plan.id)">{{ current ? 'Tu plan' : `Elegir ${plan.name}` }}</button></slot>
    </div>
</template>
```
