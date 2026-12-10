# AppIcon

Ícono por NOMBRE semántico (<AppIcon name="save" />) o por clase Solar directa (icon="icon-[solar--…]"). Decorativo por defecto (aria-hidden); con `label` se anuncia.

**Archivo:** `starter/src/components/ui/icons/AppIcon.vue` · **Grupo:** Fundamentos

## Uso

```vue
<AppIcon name="collect" />  <!-- registro único por significado en icons.js -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `name` | String | `undefined` |  |
| `icon` | String | `undefined` |  |
| `size` | String | `'md'` | sm 16 · md 20 · lg 24 · xl 32 |
| `label` | String | `undefined` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppIcon } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/icons/AppIcon.vue`

```vue
<script setup>
import { computed } from 'vue';
import { icons } from '@/components/ui/icons/icons';

// Ícono por NOMBRE semántico (<AppIcon name="save" />) o por clase Solar directa (icon="icon-[solar--…]").
// Decorativo por defecto (aria-hidden); con `label` se anuncia.
const props = defineProps({
    name: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    size: { type: String, default: 'md' }, // sm 16 · md 20 · lg 24 · xl 32
    label: { type: String, default: undefined },
});
const sizes = { sm: 'size-4', md: 'size-5', lg: 'size-6', xl: 'size-8' };
const cls = computed(() => props.icon ?? icons[props.name] ?? icons.info);
</script>

<template>
    <span :class="[cls, sizes[size], 'inline-block shrink-0']" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : 'true'" />
</template>
```
