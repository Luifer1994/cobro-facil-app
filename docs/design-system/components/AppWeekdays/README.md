# AppWeekdays

Días de cobro. v-model = días SIN cobro (0 = domingo … 6 = sábado), igual que lib/loan.js.

**Archivo:** `starter/src/components/ui/cobro/AppWeekdays.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppWeekdays v-model="form.offDays" />  <!-- [0, 6] = domingo y sábado -->
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppWeekdays } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppWeekdays.vue`

```vue
<script setup>
// Días de cobro. v-model = días SIN cobro (0 = domingo … 6 = sábado), igual que lib/loan.js.
const model = defineModel({ type: Array, default: () => [0] });
const days = [['L', 1], ['M', 2], ['X', 3], ['J', 4], ['V', 5], ['S', 6], ['D', 0]];
const toggle = (d) => (model.value = model.value.includes(d) ? model.value.filter((x) => x !== d) : [...model.value, d]);
</script>

<template>
    <div class="grid grid-cols-7 gap-1.5" role="group" aria-label="Días de cobro">
        <button v-for="[l, d] in days" :key="d" type="button" :aria-pressed="!model.includes(d)" :class="['h-11 rounded-xl font-bold transition', model.includes(d) ? 'bg-muted text-muted-foreground line-through' : 'bg-primary-soft text-primary-soft-foreground']" @click="toggle(d)">{{ l }}</button>
    </div>
</template>
```
