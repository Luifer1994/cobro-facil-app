# AppDatePicker

Fecha (y hora con `time-only` o `show-time`) sobre PrimeVue DatePicker, en español (locale en main.js). Mismo aspecto que AppInput: píldora de 56px y el ícono en un disco.

**Archivo:** `starter/src/components/ui/inputs/AppDatePicker.vue` · **Grupo:** Formularios

## Uso

```vue
<AppDatePicker v-model="range.from" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `invalid` | Boolean | `false` |  |
| `timeOnly` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDatePicker } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppDatePicker.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';
import { icons } from '@/components/ui/icons';

// Fecha (y hora con `time-only` o `show-time`) sobre PrimeVue DatePicker, en español (locale en main.js).
// Mismo aspecto que AppInput: píldora de 56px y el ícono en un disco.
defineOptions({ inheritAttrs: false });
const props = defineProps({ invalid: Boolean, timeOnly: Boolean });
const model = defineModel({ type: [Date, Array, String], default: null });
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
</script>

<template>
    <div class="relative min-w-0">
        <DatePicker
            v-bind="$attrs"
            v-model="model"
            :input-id="inputId"
            :invalid="invalid"
            :time-only="timeOnly"
            :date-format="timeOnly ? undefined : 'dd/mm/yy'"
            hour-format="12"
            fluid
            :pt="{ pcInputText: { root: { class: '!h-14 !bg-field !pl-16' } }, panel: { class: '!rounded-xl !p-3 !shadow-pop' } }"
        />
        <span class="pointer-events-none absolute left-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[timeOnly ? icons.clock : icons.calendar, 'size-5']" />
        </span>
    </div>
</template>
```
