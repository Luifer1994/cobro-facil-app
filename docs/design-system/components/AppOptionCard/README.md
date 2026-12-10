# AppOptionCard

Tarjeta-opción de un grupo de radio, (tipo de crédito, rol del usuario, medio de pago): título, descripción, dato con ícono (`meta`) y abajo un disco con ícono + valor (`trailing`). Seleccionada: superficie primary-soft, título en primary-soft-foreground, disco esmeralda y check. Uso: <AppOptionCard v-model="values.role" value="collector" title="Cobrador" icon="…" />

**Archivo:** `starter/src/components/ui/inputs/AppOptionCard.vue` · **Grupo:** Formularios

## Uso

```vue
<AppOptionCard v-model="form.role" value="collector" title="Cobrador" description="Cobra y presta en sus rutas" :icon="icons.transport" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | [String, Number] | `—` |  · obligatorio |
| `title` | String | `—` |  · obligatorio |
| `description` | String | `undefined` |  |
| `icon` | String | `undefined` |  |
| `meta` | String | `undefined` | ej. "2" puestos |
| `metaIcon` | String | `'icon-[solar--user-linear]'` |  |
| `trailing` | String | `undefined` | ej. "4 min" |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppOptionCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppOptionCard.vue`

```vue
<script setup>
import { computed } from 'vue';

// Tarjeta-opción de un grupo de radio, (tipo de crédito, rol del usuario, medio de pago):
// título, descripción, dato con ícono (`meta`) y abajo un disco con ícono + valor (`trailing`).
// Seleccionada: superficie primary-soft, título en primary-soft-foreground, disco esmeralda y check.
// Uso: <AppOptionCard v-model="values.role" value="collector" title="Cobrador" icon="…" />
defineOptions({ inheritAttrs: false });
const props = defineProps({
    value: { type: [String, Number], required: true },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    meta: { type: String, default: undefined }, // ej. "2" puestos
    metaIcon: { type: String, default: 'icon-[solar--user-linear]' },
    trailing: { type: String, default: undefined }, // ej. "4 min"
});
const model = defineModel({ default: null });
const selected = computed(() => model.value === props.value);
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        role="radio"
        :aria-checked="selected"
        :class="[
            'relative flex min-w-0 flex-col items-start gap-3 rounded-xl p-4 text-left transition',
            selected ? 'bg-primary-soft' : 'bg-card hover:bg-muted',
        ]"
        @click="model = value"
    >
        <span v-if="selected" class="absolute right-3.5 top-3.5 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
            <span class="icon-[solar--check-read-linear] size-4" />
        </span>
        <span class="min-w-0 pr-7">
            <span :class="['block text-heading-md', selected && 'text-primary-soft-foreground']">{{ title }}</span>
            <span v-if="description" class="block text-caption text-muted-foreground">{{ description }}</span>
        </span>
        <span v-if="meta" class="inline-flex items-center gap-1.5 text-caption">
            <span :class="[metaIcon, 'size-4', selected ? 'text-primary-soft-foreground' : 'text-muted-foreground']" aria-hidden="true" />{{ meta }}
        </span>
        <span v-if="icon || trailing" class="mt-auto flex w-full items-center justify-between gap-2 pt-1">
            <span v-if="icon" :class="['grid size-11 place-items-center rounded-full', selected ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground']">
                <span :class="[icon, 'size-5']" aria-hidden="true" />
            </span>
            <span v-if="trailing" :class="['text-heading-md tabular-nums', selected && 'text-primary-soft-foreground']">{{ trailing }}</span>
        </span>
    </button>
</template>
```
