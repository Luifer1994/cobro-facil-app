# AppSwitch

Prende o apaga al instante (ajustes). Para formularios que se envían, AppCheckbox.

**Archivo:** `starter/src/components/ui/inputs/AppSwitch.vue` · **Grupo:** Formularios

## Uso

```vue
<AppSwitch v-model="settings.skipHolidays" label="Saltar festivos de Colombia" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |
| `hideLabel` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSwitch } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppSwitch.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, default: undefined }, hideLabel: Boolean });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <label class="inline-flex cursor-pointer items-center gap-3">
        <ToggleSwitch v-bind="$attrs" :input-id="inputId" />
        <span v-if="label" :class="hideLabel ? 'sr-only' : 'text-label'">{{ label }}</span>
    </label>
</template>
```
