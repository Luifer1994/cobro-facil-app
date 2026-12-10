# AppBottomDock

Dock flotante inferior (< 1024px): pill bg-card con sombra, máximo 5 ítems, respeta safe-area. El activo va en esmeralda suave.

**Archivo:** `starter/src/layout/AppBottomDock.vue` · **Grupo:** Layouts

## Uso

```vue
<AppBottomDock :items="appNavigation" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |
| `counts` | Object | `() => ({})` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBottomDock } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/AppBottomDock.vue`

```vue
<script setup>
import { useNavigation } from '@/composables';

// Dock flotante inferior (< 1024px): pill bg-card con sombra, máximo 5 ítems, respeta safe-area.
// El activo va en esmeralda suave.
const props = defineProps({ items: { type: Array, required: true }, counts: { type: Object, default: () => ({}) } });
const { items: visible } = useNavigation(props.items);
</script>

<template>
    <nav
        class="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md justify-between gap-1 rounded-full bg-card p-1.5 shadow-dock lg:hidden"
        aria-label="Navegación principal"
    >
        <RouterLink v-for="item in visible.slice(0, 5)" :key="item.to" v-slot="{ href, navigate, isActive }" :to="{ name: item.to }" custom>
            <a
                :href="href"
                :aria-current="isActive ? 'page' : undefined"
                :class="[
                    'relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition',
                    isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground',
                ]"
                @click="navigate"
            >
                <span :class="[item.icon, 'size-6']" aria-hidden="true" />
                <span class="truncate">{{ item.label }}</span>
                <span
                    v-if="item.countKey && counts[item.countKey]"
                    class="absolute right-[18%] top-1 grid h-5 min-w-5 place-items-center rounded-full bg-foreground px-1 text-[11px] font-bold text-background tabular-nums"
                >
                    {{ counts[item.countKey] }}
                </span>
            </a>
        </RouterLink>
    </nav>
</template>
```
