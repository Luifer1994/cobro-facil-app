# AppBreadcrumb

Migas de pan para el panel de administración. items: [{ label, to? }]; el último es la página actual.

**Archivo:** `starter/src/components/ui/navigation/AppBreadcrumb.vue` · **Grupo:** Navegación

## Uso

```vue
<AppBreadcrumb :items="[{ label: 'Rutas', to: { name: 'routes' } }, { label: 'Ruta Centro' }]" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBreadcrumb } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppBreadcrumb.vue`

```vue
<script setup>
import { icons } from '@/components/ui/icons';

// Migas de pan para el panel de administración. items: [{ label, to? }]; el último es la página actual.
defineProps({ items: { type: Array, required: true } });
</script>

<template>
    <nav aria-label="Ruta de navegación">
        <ol class="flex flex-wrap items-center gap-1.5 text-body-sm">
            <li v-for="(item, index) in items" :key="item.label" class="flex items-center gap-1.5">
                <span v-if="index > 0" :class="[icons.next, 'size-3.5 text-muted-foreground']" aria-hidden="true" />
                <RouterLink v-if="item.to && index < items.length - 1" :to="item.to" class="text-muted-foreground hover:text-foreground">{{ item.label }}</RouterLink>
                <span v-else aria-current="page" class="font-medium">{{ item.label }}</span>
            </li>
        </ol>
    </nav>
</template>
```
