# AppChip

Pill seleccionable o de acción rápida (lugares guardados, etiquetas de calificación).

**Archivo:** `starter/src/components/ui/inputs/AppChip.vue` · **Grupo:** Formularios

## Uso

```vue
<AppChipGroup v-model="form.tasa" :options="settings.rateOptions" suffix=" %" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `icon` | String | `undefined` |  |
| `selected` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppChip } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppChip.vue`

```vue
<script setup>
// Pill seleccionable o de acción rápida (lugares guardados, etiquetas de calificación).
defineOptions({ inheritAttrs: false });
defineProps({ label: { type: String, required: true }, icon: { type: String, default: undefined }, selected: Boolean });
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        :aria-pressed="selected"
        :class="[
            'inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-label leading-none transition',
            selected ? 'bg-foreground text-background' : 'bg-muted text-foreground hover:bg-primary-soft',
        ]"
    >
        <span v-if="icon" :class="[icon, 'size-[18px]']" aria-hidden="true" />
        {{ label }}
    </button>
</template>
```
