# AppDrawer

Panel lateral sobre Drawer. En celular sale desde abajo (`mobileBottom`) o a pantalla completa.

**Archivo:** `starter/src/components/ui/overlays/AppDrawer.vue` · **Grupo:** Overlays

## Uso

```vue
<AppDrawer v-model:visible="filters" title="Filtros" mobile-bottom>…</AppDrawer>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `undefined` |  |
| `position` | String | `'right'` |  |
| `mobileBottom` | Boolean | `false` |  |

**Slots:** `footer`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDrawer } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppDrawer.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables';

// Panel lateral sobre Drawer. En celular sale desde abajo (`mobileBottom`) o a pantalla completa.
defineOptions({ inheritAttrs: false });
const props = defineProps({ title: { type: String, default: undefined }, position: { type: String, default: 'right' }, mobileBottom: Boolean });
const visible = defineModel('visible', { type: Boolean, default: false });
const isMobile = useIsMobile();
const pos = computed(() => (isMobile.value && props.mobileBottom ? 'bottom' : props.position));
</script>

<template>
    <Drawer
        v-bind="$attrs"
        v-model:visible="visible"
        :header="title"
        :position="pos"
        :pt="{
            root: { class: [pos === 'bottom' ? '!h-auto !max-h-[85dvh] !rounded-t-xl' : '!w-[min(22rem,88vw)]'] },
            mask: { class: '!bg-overlay' },
        }"
    >
        <slot />
        <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    </Drawer>
</template>
```
