# AppInputEmail

Correo: teclado de correo, autocompletado y minúsculas.

**Archivo:** `starter/src/components/ui/inputs/AppInputEmail.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputEmail v-model="form.email" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputEmail } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputEmail.vue`

```vue
<script setup>
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { icons } from '@/components/ui/icons';

// Correo: teclado de correo, autocompletado y minúsculas.
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, default: '' });
</script>

<template>
    <AppInput v-bind="$attrs" :model-value="model" type="email" :icon="icons.email" inputmode="email" autocomplete="email" autocapitalize="off" placeholder="tu@correo.co" @update:model-value="(v) => (model = (v ?? '').trim().toLowerCase())" />
</template>
```
