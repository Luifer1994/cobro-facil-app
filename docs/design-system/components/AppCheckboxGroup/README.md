# AppCheckboxGroup

Varias casillas sobre un arreglo (rutas de un usuario, frecuencias permitidas, permisos).

**Archivo:** `starter/src/components/ui/inputs/AppCheckboxGroup.vue` · **Grupo:** Formularios

## Uso

```vue
<AppCheckboxGroup v-model="form.routes" name="routes" :options="routes.map((r) => ({ label: r.name, value: r.id }))" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `options` | Array | `() => []` | [{ label, value }] |
| `name` | String | `—` |  · obligatorio |
| `columns` | Number | `1` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppCheckboxGroup } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppCheckboxGroup.vue`

```vue
<script setup>
import AppCheckbox from '@/components/ui/inputs/AppCheckbox.vue';

// Varias casillas sobre un arreglo (rutas de un usuario, frecuencias permitidas, permisos).
defineOptions({ inheritAttrs: false });
const props = defineProps({
    options: { type: Array, default: () => [] }, // [{ label, value }]
    name: { type: String, required: true },
    columns: { type: Number, default: 1 },
});
const model = defineModel({ type: Array, default: () => [] });
const toggle = (value, on) => (model.value = on ? [...model.value, value] : model.value.filter((v) => v !== value));
</script>

<template>
    <div v-bind="$attrs" :class="['grid gap-3', props.columns === 2 && 'sm:grid-cols-2']">
        <AppCheckbox
            v-for="o in options"
            :key="o.value"
            :name="`${props.name}-${o.value}`"
            :label="o.label"
            :model-value="model.includes(o.value)"
            @update:model-value="(on) => toggle(o.value, on)"
        />
    </div>
</template>
```
