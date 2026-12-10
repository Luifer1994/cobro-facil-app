# AppActionsMenu

Menú de acciones de una fila o tarjeta (⋯). items: [{ label, icon, command, danger? }]

**Archivo:** `starter/src/components/ui/overlays/AppActionsMenu.vue` · **Grupo:** Overlays

## Uso

```vue
<AppActionsMenu :items="[{ label: 'Imprimir recibo', icon: icons.printer, command: print }]" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |
| `label` | String | `'Más acciones'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppActionsMenu } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppActionsMenu.vue`

```vue
<script setup>
import { ref } from 'vue';
import { AppButtonIconMore } from '@/components/ui/buttons';

// Menú de acciones de una fila o tarjeta (⋯). items: [{ label, icon, command, danger? }]
defineProps({
    items: { type: Array, required: true },
    label: { type: String, default: 'Más acciones' },
});
const menu = ref(null);
</script>

<template>
    <AppButtonIconMore :label="label" aria-haspopup="true" @click="menu?.toggle($event)" />
    <Menu ref="menu" :model="items" popup :pt="{ root: { class: '!min-w-52 !rounded-lg !p-1.5 !shadow-pop' } }">
        <template #item="{ item, props: itemProps }">
            <a v-bind="itemProps.action" :class="['flex items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm', item.danger && 'text-danger']">
                <span v-if="item.icon" :class="[item.icon, 'size-5']" aria-hidden="true" />
                <span>{{ item.label }}</span>
            </a>
        </template>
    </Menu>
</template>
```
