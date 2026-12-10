# AppEmptySearch

Sin resultados para una búsqueda. Muestra el término y ofrece limpiar.

**Archivo:** `starter/src/components/ui/feedback/AppEmptySearch.vue` · **Grupo:** Feedback

## Uso

```vue
<AppEmptySearch :term="search" @clear="search = ''" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `query` | String | `''` |  |

**Eventos:** `clear`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppEmptySearch } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppEmptySearch.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppEmpty from '@/components/ui/feedback/AppEmpty.vue';
import { emptyPresets } from '@/components/ui/feedback/feedbackPresets';
import { AppButton } from '@/components/ui/buttons';

// Sin resultados para una búsqueda. Muestra el término y ofrece limpiar.
const props = defineProps({ query: { type: String, default: '' } });
const emit = defineEmits(['clear']);
const title = computed(() => (props.query ? `Nada para “${props.query}”` : emptyPresets.search.title));
</script>

<template>
    <AppEmpty v-bind="emptyPresets.search" :title="title">
        <AppButton v-if="query" variant="outline" size="sm" label="Limpiar búsqueda" @click="emit('clear')" />
    </AppEmpty>
</template>
```
