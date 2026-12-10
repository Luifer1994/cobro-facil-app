# AppInputSearch

Búsqueda: lupa en disco y botón para limpiar cuando hay texto.

**Archivo:** `starter/src/components/ui/inputs/AppInputSearch.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputSearch v-model="search" placeholder="Nombre, cédula o celular" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputSearch } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputSearch.vue`

```vue
<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';
import AppButtonIconClose from '@/components/ui/buttons/AppButtonIconClose.vue';
import { icons } from '@/components/ui/icons';

// Búsqueda: lupa en disco y botón para limpiar cuando hay texto.
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, default: '' });
</script>

<template>
    <div class="relative min-w-0">
        <AppInput v-bind="$attrs" v-model="model" type="search" :icon="icons.search" enterkeyhint="search" :class="model && '!pr-14'" />
        <AppButtonIconClose v-if="model" size="sm" variant="ghost" label="Limpiar búsqueda" :tooltip="false" class="!absolute right-2 top-2" @click="model = ''" />
    </div>
</template>
```
