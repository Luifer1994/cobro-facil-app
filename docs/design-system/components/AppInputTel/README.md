# AppInputTel

Celular colombiano: prefijo +57 fijo y formato en vivo "300 456 7890". v-model guarda solo los 10 dígitos ("3004567890").

**Archivo:** `starter/src/components/ui/inputs/AppInputTel.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputTel v-model="form.telefono" />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputTel } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputTel.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { digits, phone } from '@/lib';

// Celular colombiano: prefijo +57 fijo y formato en vivo "300 456 7890".
// v-model guarda solo los 10 dígitos ("3004567890").
defineOptions({ inheritAttrs: false });
const model = defineModel({ type: String, default: '' });
const display = computed({
    get: () => {
        const d = digits(model.value);
        return d.length === 10 ? phone(d) : d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' '));
    },
    set: (v) => (model.value = digits(v).slice(0, 10)),
});
</script>

<template>
    <AppInput v-bind="$attrs" v-model="display" type="tel" prefix="+57" inputmode="tel" autocomplete="tel-national" :maxlength="12" placeholder="300 456 7890" />
</template>
```
