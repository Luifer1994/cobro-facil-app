# AppError



**Archivo:** `starter/src/components/ui/feedback/AppError.vue` · **Grupo:** Feedback

## Uso

```vue
<AppError title="No pudimos cargar la ruta" @retry="refetch" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `'No pudimos cargar esto'` |  |
| `description` | String | `'Revisa tu conexión e inténtalo otra vez.'` |  |

**Eventos:** `retry`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppError } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppError.vue`

```vue
<script setup>
import { AppButton } from '@/components/ui/buttons';

defineProps({
    title: { type: String, default: 'No pudimos cargar esto' },
    description: { type: String, default: 'Revisa tu conexión e inténtalo otra vez.' },
});
const emit = defineEmits(['retry']);
</script>

<template>
    <div class="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-10 text-center shadow-card" role="alert">
        <span class="grid size-16 place-items-center rounded-full bg-danger-soft text-danger">
            <span class="icon-[solar--danger-triangle-linear] size-7" aria-hidden="true" />
        </span>
        <h2 class="text-heading-sm">{{ title }}</h2>
        <p class="max-w-xs text-body-sm text-muted-foreground">{{ description }}</p>
        <AppButton variant="secondary" size="sm" label="Reintentar" icon="icon-[solar--restart-linear]" @click="emit('retry')" />
    </div>
</template>
```
