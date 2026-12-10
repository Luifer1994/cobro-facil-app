# AppButtonIcon

Disco de ícono = AppButton con `icon-only`. Hereda colores y tamaños de buttonVariants.js. `label` es obligatorio: nombre accesible y tooltip. `dot` marca novedades con un punto rojo.

**Archivo:** `starter/src/components/ui/buttons/AppButtonIcon.vue` · **Grupo:** Acciones

## Uso

```vue
<AppButtonIcon icon="phone" label="Llamar al cliente" @click="call" />
<AppButtonIconLocate />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `icon` | String | `—` |  · obligatorio |
| `label` | String | `—` |  · obligatorio |
| `variant` | String | `'card'` |  |
| `size` | String | `'md'` |  |
| `dot` | Boolean | `false` |  |
| `tooltip` | Boolean | `true` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIcon } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIcon.vue`

```vue
<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';

// Disco de ícono = AppButton con `icon-only`. Hereda colores y tamaños de buttonVariants.js.
// `label` es obligatorio: nombre accesible y tooltip. `dot` marca novedades con un punto rojo.
defineOptions({ inheritAttrs: false });
defineProps({
    icon: { type: String, required: true },
    label: { type: String, required: true },
    variant: { type: String, default: 'card' },
    size: { type: String, default: 'md' },
    dot: Boolean,
    tooltip: { type: Boolean, default: true },
});
</script>

<template>
    <span class="relative inline-flex shrink-0">
        <AppButton v-bind="$attrs" v-tooltip.bottom="tooltip ? label : undefined" :icon="icon" :label="label" :variant="variant" :size="size" icon-only>
            <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
        </AppButton>
        <span v-if="dot" class="pointer-events-none absolute right-2.5 top-2.5 size-2.5 rounded-full border-2 border-card bg-danger" aria-hidden="true" />
    </span>
</template>
```
