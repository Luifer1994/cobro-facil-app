# AppButtonBack

"Volver" con texto: a la ruta `to` (nombre) o atrás en el historial.

**Archivo:** `starter/src/components/ui/buttons/AppButtonBack.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonBack />
<AppButtonBack size="lg" block :loading="isPending" />
<AppButtonBack label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `to` | [String, Object] | `undefined` |  |

## Reglas

- Preset `buttonPresets.back`: texto «Volver», ícono `icons.back`, variante `ghost`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonBack } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonBack.vue`

```vue
<script setup>
import { useRouter } from 'vue-router';
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Volver" con texto: a la ruta `to` (nombre) o atrás en el historial.
defineOptions({ inheritAttrs: false });
const props = defineProps({ to: { type: [String, Object], default: undefined } });
const router = useRouter();
const back = () => (props.to ? router.push(typeof props.to === 'string' ? { name: props.to } : props.to) : router.back());
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.back, ...$attrs }" @click="back" />
</template>
```
