# AppSection

Bloque de página con título, descripción y acción a la derecha. No es tarjeta: agrupa tarjetas.

**Archivo:** `starter/src/components/ui/display/AppSection.vue` · **Grupo:** Datos

## Uso

```vue
<AppSection title="Cobradores ahora" description="Se actualiza cada 15 segundos">…</AppSection>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `—` |  · obligatorio |
| `description` | String | `undefined` |  |
| `as` | String | `'section'` |  |

**Slots:** `actions`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSection } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppSection.vue`

```vue
<script setup>
// Bloque de página con título, descripción y acción a la derecha. No es tarjeta: agrupa tarjetas.
defineProps({
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    as: { type: String, default: 'section' },
});
</script>

<template>
    <component :is="as" class="flex flex-col gap-4">
        <header class="flex items-end justify-between gap-3">
            <div class="min-w-0">
                <h2 class="text-heading-sm">{{ title }}</h2>
                <p v-if="description" class="text-body-sm text-muted-foreground">{{ description }}</p>
            </div>
            <slot name="actions" />
        </header>
        <slot />
    </component>
</template>
```
