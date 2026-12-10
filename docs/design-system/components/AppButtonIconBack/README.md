# AppButtonIconBack

Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconBack.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconBack />
<AppButtonIconBack size="sm" @click="…" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `to` | [String, Object] | `undefined` |  |

## Reglas

- Preset `iconButtonPresets.back`: ícono `icons.back`, etiqueta accesible «Volver», variante `card`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconBack } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconBack.vue`

```vue
<script setup>
import { useRouter } from 'vue-router';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';

// Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.
defineOptions({ inheritAttrs: false });
const props = defineProps({ to: { type: [String, Object], default: undefined } });
const router = useRouter();
const back = () => (props.to ? router.push(typeof props.to === 'string' ? { name: props.to } : props.to) : router.back());
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.back, ...$attrs }" @click="back" />
</template>
```
