# AppSkeleton



**Archivo:** `starter/src/components/ui/feedback/AppSkeleton.vue` · **Grupo:** Feedback

## Uso

```vue
<AppSkeleton variant="list-item" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSkeleton } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppSkeleton.vue`

```vue
<script setup>
defineOptions({ inheritAttrs: false });
</script>

<template>
    <Skeleton v-bind="$attrs" :pt="{ root: { class: '!bg-muted' } }" />
</template>
```
