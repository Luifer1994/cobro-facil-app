# AppCheckbox



**Archivo:** `starter/src/components/ui/inputs/AppCheckbox.vue` · **Grupo:** Formularios

## Uso

```vue
<AppCheckbox v-model="transfersOk" label="Confirmé Nequi y banco en la app" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |
| `invalid` | Boolean | `false` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppCheckbox } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppCheckbox.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined }, invalid: Boolean });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <label class="inline-flex cursor-pointer items-start gap-3 text-body-sm">
        <Checkbox v-bind="$attrs" :input-id="inputId" :invalid="invalid" binary class="mt-px" />
        <span><slot>{{ label }}</slot></span>
    </label>
</template>
```
