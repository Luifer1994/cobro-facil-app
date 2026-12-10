# AppListItem

Fila de lista: ícono en disco + título + subtítulo + acción al final. Con `to` navega (RouterLink); con `clickable` es un botón con chevron.

**Archivo:** `starter/src/components/ui/display/AppListItem.vue` · **Grupo:** Datos

## Uso

```vue
<AppListItem :title="c.nombre" :subtitle="c.negocio" :to="{ name: 'collect', params: { id: c.id } }" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `—` |  · obligatorio |
| `subtitle` | String | `undefined` |  |
| `icon` | String | `undefined` |  |
| `iconTone` | String | `'muted'` | muted | accent (esmeralda suave) | danger |
| `to` | [String, Object] | `undefined` |  |
| `clickable` | Boolean | `false` |  |

**Slots:** `leading`, `trail`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppListItem } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppListItem.vue`

```vue
<script setup>
import { computed } from 'vue';

// Fila de lista: ícono en disco + título + subtítulo + acción al final.
// Con `to` navega (RouterLink); con `clickable` es un botón con chevron.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    iconTone: { type: String, default: 'muted' }, // muted | accent (esmeralda suave) | danger
    to: { type: [String, Object], default: undefined },
    clickable: Boolean,
});
const tag = computed(() => (props.to ? 'RouterLink' : props.clickable ? 'button' : 'div'));
const tones = { muted: 'bg-muted text-foreground', accent: 'bg-primary-soft text-primary-soft-foreground', danger: 'bg-danger-soft text-danger' };
</script>

<template>
    <component
        :is="tag"
        v-bind="$attrs"
        :to="to"
        :type="tag === 'button' ? 'button' : undefined"
        class="flex min-h-15 w-full min-w-0 items-center gap-3 py-3 text-left"
    >
        <slot name="leading">
            <span v-if="icon" :class="['grid size-12 shrink-0 place-items-center rounded-full', tones[iconTone]]">
                <span :class="[icon, 'size-5']" aria-hidden="true" />
            </span>
        </slot>
        <span class="min-w-0 flex-1">
            <span :class="['block truncate text-body font-medium', iconTone === 'danger' && 'text-danger']">{{ title }}</span>
            <span v-if="subtitle" class="block truncate text-body-sm text-muted-foreground">{{ subtitle }}</span>
        </span>
        <span v-if="$slots.trail || to || clickable" class="flex shrink-0 items-center gap-2 text-muted-foreground">
            <slot name="trail"><span class="icon-[solar--alt-arrow-right-linear] size-5" aria-hidden="true" /></slot>
        </span>
    </component>
</template>
```
