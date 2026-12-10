# AppDivider



**Archivo:** `starter/src/components/ui/display/AppDivider.vue` · **Grupo:** Datos

## Uso

```vue
<AppDivider />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDivider } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppDivider.vue`

```vue
<script setup>
defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined } });
</script>

<template>
    <Divider v-bind="$attrs" align="center" :pt="{ root: { class: '!my-1 before:!border-border' } }">
        <span v-if="label" class="text-caption font-semibold text-muted-foreground">{{ label }}</span>
    </Divider>
</template>
```
