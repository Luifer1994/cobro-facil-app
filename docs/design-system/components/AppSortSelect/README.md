# AppSortSelect

Orden del listado. options: [{ label, value: { field, order } }]. La primera es el default (más reciente).

**Archivo:** `starter/src/components/ui/data/AppSortSelect.vue` · **Grupo:** Listados

## Uso

```vue
<AppSortSelect v-model="sort" :options="[{ label: 'Mayor saldo', value: { field: 'saldo', order: 'desc' } }]" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `options` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSortSelect } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/data/AppSortSelect.vue`

```vue
<script setup>
import { computed } from 'vue';
import { AppSelect } from '@/components/ui/inputs';

// Orden del listado. options: [{ label, value: { field, order } }]. La primera es el default (más reciente).
const props = defineProps({ options: { type: Array, required: true } });
const sort = defineModel({ type: Object, default: undefined });
const key = (s) => (s ? `${s.field}:${s.order}` : '');
const selectOptions = computed(() => props.options.map((o) => ({ label: o.label, value: key(o.value) })));
const selected = computed({
    get: () => key(sort.value ?? props.options[0]?.value),
    set: (value) => (sort.value = props.options.find((o) => key(o.value) === value)?.value),
});
</script>

<template>
    <AppSelect v-model="selected" :options="selectOptions" size="sm" aria-label="Ordenar" />
</template>
```
