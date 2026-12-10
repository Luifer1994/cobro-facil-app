# AppEmpty

Estados vacíos con disco, título, explicación y acción.

**Archivo:** `starter/src/components/ui/feedback/AppEmpty.vue` · **Grupo:** Feedback

## Uso

```vue
<AppEmptyPreset name="route-done" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `icon` | String | `'icon-[solar--inbox-linear]'` |  |
| `title` | String | `—` |  · obligatorio |
| `description` | String | `undefined` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppEmpty } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppEmpty.vue`

```vue
<script setup>
defineProps({
    icon: { type: String, default: 'icon-[solar--inbox-linear]' },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
});
</script>

<template>
    <div class="flex flex-col items-center gap-3 px-6 py-10 text-center">
        <span class="grid size-16 place-items-center rounded-full bg-muted">
            <span :class="[icon, 'size-7']" aria-hidden="true" />
        </span>
        <h2 class="text-heading-sm">{{ title }}</h2>
        <p v-if="description" class="max-w-xs text-body-sm text-muted-foreground">{{ description }}</p>
        <div v-if="$slots.default" class="mt-1 flex gap-2"><slot /></div>
    </div>
</template>
```
