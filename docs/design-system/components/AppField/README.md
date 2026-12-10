# AppField

Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).

**Archivo:** `starter/src/components/ui/forms/AppField.vue` · **Grupo:** Formularios

## Uso

```vue
<AppField label="Cédula" name="cedula" :error="errors.cedula?.[0]"><AppInputDocument v-model="form.cedula" /></AppField>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |
| `name` | String | `undefined` |  |
| `error` | String | `''` |  |
| `hint` | String | `''` |  |
| `required` | Boolean | `false` |  |

**Slots:** `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppField } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/forms/AppField.vue`

```vue
<script setup>
// Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).
defineProps({
    label: { type: String, default: undefined },
    name: { type: String, default: undefined },
    error: { type: String, default: '' },
    hint: { type: String, default: '' },
    required: Boolean,
});
</script>

<template>
    <div class="flex min-w-0 flex-col gap-2">
        <label v-if="label" :for="name" class="text-label font-semibold">
            {{ label }}<span v-if="required" class="ml-0.5 text-danger" aria-hidden="true">*</span>
        </label>
        <slot />
        <p v-if="error" class="flex items-center gap-1.5 text-caption font-semibold text-danger" role="alert">
            <span class="icon-[solar--danger-circle-linear] size-4 shrink-0" aria-hidden="true" />{{ error }}
        </p>
        <p v-else-if="hint" class="text-caption text-muted-foreground">{{ hint }}</p>
    </div>
</template>
```
