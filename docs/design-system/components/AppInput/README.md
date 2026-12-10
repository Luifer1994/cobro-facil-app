# AppInput

Input "todo en uno" sobre PrimeVue: text/email/tel/search → InputText · password → Password · textarea → Textarea. 56px, píldora sobre `field`. `icon` va en un disco a la izquierda (como la diseño); `prefix` fijo ("+57"). Pasa `name` por $attrs para que @primevue/forms registre el campo.

**Archivo:** `starter/src/components/ui/inputs/AppInput.vue` · **Grupo:** Formularios

## Uso

```vue
<AppField name="nombre" label="Nombre completo">
  <AppInput v-model="form.nombre" icon="user" />
</AppField>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `type` | String | `'text'` |  |
| `icon` | String | `undefined` |  |
| `prefix` | String | `undefined` |  |
| `invalid` | Boolean | `false` |  |
| `rows` | Number | `3` |  |
| `maxlength` | Number | `undefined` |  |
| `showCount` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInput } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInput.vue`

```vue
<script setup>
import { computed, useAttrs } from 'vue';

// Input "todo en uno" sobre PrimeVue: text/email/tel/search → InputText · password → Password ·
// textarea → Textarea. 56px, píldora sobre `field`. `icon` va en un disco a la izquierda (como la
// diseño); `prefix` fijo ("+57").
// Pasa `name` por $attrs para que @primevue/forms registre el campo.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    type: { type: String, default: 'text' },
    icon: { type: String, default: undefined },
    prefix: { type: String, default: undefined },
    invalid: Boolean,
    rows: { type: Number, default: 3 },
    maxlength: { type: Number, default: undefined },
    showCount: Boolean,
});
const model = defineModel();
const attrs = useAttrs();
const inputId = computed(() => attrs.id ?? attrs.name);
const count = computed(() => String(model.value ?? '').length);
</script>

<template>
    <div class="relative flex min-w-0 flex-col gap-1">
        <Textarea
            v-if="type === 'textarea'"
            v-bind="$attrs"
            :id="inputId"
            v-model="model"
            class="!bg-field"
            :rows="rows"
            :maxlength="maxlength"
            :invalid="invalid"
            auto-resize
            fluid
        />
        <Password
            v-else-if="type === 'password'"
            v-bind="$attrs"
            v-model="model"
            :input-id="inputId"
            :invalid="invalid"
            :feedback="false"
            toggle-mask
            fluid
            :pt="{ pcInputText: { root: { class: ['!h-14 !bg-field', icon && '!pl-16'] } } }"
        />
        <InputText
            v-else
            v-bind="$attrs"
            :id="inputId"
            v-model="model"
            :type="type === 'search' ? 'search' : type"
            :maxlength="maxlength"
            :invalid="invalid"
            fluid
            :class="['!h-14 !bg-field', icon ? '!pl-16' : prefix && '!pl-[4.25rem]']"
        />
        <span v-if="icon && type !== 'textarea'" class="pointer-events-none absolute left-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[icon, 'size-5']" />
        </span>
        <span
            v-if="prefix && type !== 'textarea'"
            class="pointer-events-none absolute left-1.5 top-1.5 flex h-11 items-center rounded-full bg-muted px-3 text-label text-foreground"
        >
            {{ prefix }}
        </span>
        <span v-if="showCount && maxlength" class="self-end text-caption text-muted-foreground tabular-nums">{{ count }}/{{ maxlength }}</span>
    </div>
</template>
```
