# AppSpinner

Indicador de actividad sobre ProgressSpinner. size: sm 24px · md 36px.

**Archivo:** `starter/src/components/ui/feedback/AppSpinner.vue` · **Grupo:** Feedback

## Uso

```vue
<AppSpinner size="sm" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `size` | String | `'md'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSpinner } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppSpinner.vue`

```vue
<script setup>
// Indicador de actividad sobre ProgressSpinner. size: sm 24px · md 36px.
defineOptions({ inheritAttrs: false });
defineProps({ size: { type: String, default: 'md' } });
</script>

<template>
    <ProgressSpinner
        v-bind="$attrs"
        stroke-width="6"
        :class="['!m-0', size === 'sm' ? '!size-6' : '!size-9']"
        :pt="{ circle: { class: '!stroke-foreground' } }"
        aria-label="Cargando"
    />
</template>
```
