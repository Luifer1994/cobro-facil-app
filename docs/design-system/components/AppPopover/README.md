# AppPopover

Contenido flotante anclado a un disparador. Slot #trigger recibe { toggle }.

**Archivo:** `starter/src/components/ui/overlays/AppPopover.vue` · **Grupo:** Overlays

## Uso

```vue
<AppPopover><template #trigger="{ toggle }"><AppButtonIconInfo @click="toggle" /></template>Equivale al 20 % mensual.</AppPopover>
```

## API


**Slots:** `trigger`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppPopover } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppPopover.vue`

```vue
<script setup>
import { ref } from 'vue';

// Contenido flotante anclado a un disparador. Slot #trigger recibe { toggle }.
defineOptions({ inheritAttrs: false });
const panel = ref(null);
const toggle = (event) => panel.value?.toggle(event);
defineExpose({ toggle, hide: () => panel.value?.hide() });
</script>

<template>
    <slot name="trigger" :toggle="toggle" />
    <Popover ref="panel" v-bind="$attrs" :pt="{ root: { class: '!rounded-lg !border-0 !shadow-pop' }, content: { class: '!p-4' } }">
        <slot />
    </Popover>
</template>
```
