# AppButtonGroup

Botones de un formulario: apilados a lo ancho en celular, alineados a la derecha desde sm.

**Archivo:** `starter/src/components/ui/buttons/AppButtonGroup.vue` · **Grupo:** Acciones

## Uso

```vue
<AppButtonGroup>
  <AppButtonCancel @click="close" />
  <AppButtonSave :loading="isPending" @click="save" />
</AppButtonGroup>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `align` | String | `'end'` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonGroup } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonGroup.vue`

```vue
<script setup>
// Botones de un formulario: apilados a lo ancho en celular, alineados a la derecha desde sm.
defineProps({ align: { type: String, default: 'end' } });
</script>

<template>
    <div :class="['flex flex-col-reverse gap-2 sm:flex-row sm:items-center', align === 'end' ? 'sm:justify-end' : 'sm:justify-between']">
        <slot />
    </div>
</template>
```
