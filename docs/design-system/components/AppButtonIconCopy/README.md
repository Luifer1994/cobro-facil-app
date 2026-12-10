# AppButtonIconCopy

Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).

**Archivo:** `starter/src/components/ui/buttons/AppButtonIconCopy.vue` · **Grupo:** Acciones

**Familia:** [AppButtonIconPresets](../AppButtonIconPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonIconCopy />
<AppButtonIconCopy size="sm" @click="…" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `text` | String | `—` |  · obligatorio |
| `successMessage` | String | `'Copiado'` |  |

## Reglas

- Preset `iconButtonPresets.copy`: ícono `icons.copy`, etiqueta accesible «Copiar», variante `ghost`.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconCopy } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonIconCopy.vue`

```vue
<script setup>
import { ref } from 'vue';
import AppButtonIcon from '@/components/ui/buttons/AppButtonIcon.vue';
import { iconButtonPresets } from '@/components/ui/buttons/buttonPresets';
import { icons } from '@/components/ui/icons';
import { useNotify } from '@/composables';

// Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).
defineOptions({ inheritAttrs: false });
const props = defineProps({ text: { type: String, required: true }, successMessage: { type: String, default: 'Copiado' } });
const notify = useNotify();
const copied = ref(false);
const copy = async () => {
    try {
        await navigator.clipboard.writeText(props.text);
        copied.value = true;
        notify.success(props.successMessage);
        setTimeout(() => (copied.value = false), 1500);
    } catch {
        notify.error('No pudimos copiar', 'Selecciona el texto y cópialo a mano.');
    }
};
</script>

<template>
    <AppButtonIcon v-bind="{ ...iconButtonPresets.copy, ...$attrs }" :icon="copied ? icons.check : iconButtonPresets.copy.icon" @click="copy" />
</template>
```
