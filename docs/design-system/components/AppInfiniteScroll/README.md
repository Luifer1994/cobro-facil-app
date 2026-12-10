# AppInfiniteScroll

Scroll infinito (celular): IntersectionObserver + botón "Cargar más" de respaldo.

**Archivo:** `starter/src/components/ui/data/AppInfiniteScroll.vue` · **Grupo:** Listados

## Uso

```vue
<AppInfiniteScroll :has-more="hasNextPage" :loading="isFetchingNextPage" @load-more="fetchNextPage" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `hasMore` | Boolean | `false` |  |
| `loading` | Boolean | `false` |  |

**Eventos:** `load-more`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInfiniteScroll } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/data/AppInfiniteScroll.vue`

```vue
<script setup>
import { useIntersectionObserver } from '@vueuse/core';
import { ref } from 'vue';
import { AppButton } from '@/components/ui/buttons';

// Scroll infinito (celular): IntersectionObserver + botón "Cargar más" de respaldo.
const props = defineProps({ hasMore: Boolean, loading: Boolean });
const emit = defineEmits(['load-more']);
const sentinel = ref(null);

useIntersectionObserver(sentinel, ([entry]) => {
    if (entry?.isIntersecting && props.hasMore && !props.loading) emit('load-more');
});
</script>

<template>
    <div ref="sentinel" class="flex justify-center py-4">
        <AppButton v-if="hasMore" variant="secondary" size="sm" label="Cargar más" :loading="loading" @click="emit('load-more')" />
        <p v-else class="text-caption text-muted-foreground">No hay más resultados</p>
    </div>
</template>
```
