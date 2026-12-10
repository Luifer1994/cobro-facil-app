# AppSelect

size="md": select de formulario (44px, borde). size="sm": compacto (36px, fondo suave) para filtros.

**Archivo:** `starter/src/components/ui/inputs/AppSelect.vue` · **Grupo:** Formularios

## Uso

```vue
<AppSelect v-model="form.collector_id" :options="collectors.map((u) => ({ label: u.name, value: u.id }))" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `options` | Array | `() => []` |  |
| `size` | String | `'md'` |  |
| `invalid` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSelect } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppSelect.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';

// size="md": select de formulario (44px, borde). size="sm": compacto (36px, fondo suave) para filtros.
defineOptions({ inheritAttrs: false });
defineProps({ options: { type: Array, default: () => [] }, size: { type: String, default: 'md' }, invalid: Boolean });
const attrs = useAttrs();
const labelId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <Select
        v-bind="$attrs"
        :label-id="labelId"
        :options="options"
        option-label="label"
        option-value="value"
        :invalid="invalid"
        :fluid="size === 'md'"
        :class="size === 'sm' ? '!h-9 !border-0 !bg-muted text-[13px] font-medium' : '!h-11 items-center'"
    >
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </Select>
</template>
```
