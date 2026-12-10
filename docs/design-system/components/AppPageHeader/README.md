# AppPageHeader

Encabezado de página: eyebrow + título + descripción a la izquierda, acciones a la derecha.

**Archivo:** `starter/src/components/ui/display/AppPageHeader.vue` · **Grupo:** Datos

## Uso

```vue
<AppPageHeader eyebrow="Jueves 10 de diciembre" title="Así va el día">
  <AppButtonNewLoan :to="{ name: 'new-loan' }" />
</AppPageHeader>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `eyebrow` | String | `undefined` |  |
| `title` | String | `—` |  · obligatorio |
| `description` | String | `undefined` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPageHeader } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppPageHeader.vue`

```vue
<script setup>
// Encabezado de página: eyebrow + título + descripción a la izquierda, acciones a la derecha.
defineProps({
    eyebrow: { type: String, default: undefined },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
});
</script>

<template>
    <header class="flex flex-wrap items-end justify-between gap-4">
        <div class="min-w-0">
            <p v-if="eyebrow" class="text-caption font-semibold uppercase tracking-[0.08em] text-muted-foreground">{{ eyebrow }}</p>
            <h1 class="text-display-sm text-balance">{{ title }}</h1>
            <p v-if="description" class="mt-1 text-body-sm text-muted-foreground">{{ description }}</p>
        </div>
        <div v-if="$slots.default" class="flex flex-wrap items-center gap-2"><slot /></div>
    </header>
</template>
```
