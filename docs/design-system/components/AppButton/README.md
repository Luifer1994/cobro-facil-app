# AppButton

BASE de todos los botones (sobre PrimeVue Button). Color y tamaño salen de buttonVariants.js. AppButtonIcon = AppButton con `icon-only`; los semánticos (AppButtonSave, AppButtonIconClose…) = AppButton/AppButtonIcon con un preset de buttonPresets.js. variant: primary | secondary | outline | ghost | danger | danger-ghost | danger-soft | accent | soft | card | muted | light | floating

**Archivo:** `starter/src/components/ui/buttons/AppButton.vue` · **Grupo:** Acciones

## Uso

```vue
<AppButton variant="primary" icon="check" label="Registrar pago" :loading="isPending" @click="save" />
<AppButton variant="ghost" size="sm" label="Cancelar" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `undefined` |  |
| `variant` | String | `'primary'` |  |
| `size` | String | `'md'` | sm 40 · md 48 · lg 56 |
| `icon` | String | `undefined` | clase Iconify: 'icon-[solar--add-circle-linear]' (mejor desde `icons`) |
| `iconPos` | String | `'left'` |  |
| `iconOnly` | Boolean | `false` | disco: el label pasa a aria-label |
| `block` | Boolean | `false` |  |
| `loading` | Boolean | `false` |  |
| `disabled` | Boolean | `false` |  |
| `guardMs` | Number | `1000` | anti doble clic |
| `to` | [String, Object] | `undefined` | con `to` se pinta como enlace (RouterLink) y conserva el estilo |

**Eventos:** `click`

## Reglas

- Sin sombra. Una sola acción primaria por vista. Texto en verbo: "Registrar pago", nunca "Aceptar".
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButton } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButton.vue`

```vue
<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { buttonSizes, buttonVariants, iconButtonSizes, iconSizeFor } from '@/components/ui/buttons/buttonVariants';

// BASE de todos los botones (sobre PrimeVue Button). Color y tamaño salen de buttonVariants.js.
// AppButtonIcon = AppButton con `icon-only`; los semánticos (AppButtonSave, AppButtonIconClose…)
// = AppButton/AppButtonIcon con un preset de buttonPresets.js.
// variant: primary | secondary | outline | ghost | danger | danger-ghost | danger-soft | accent | soft | card | muted | light | floating
defineOptions({ inheritAttrs: false });
const props = defineProps({
    label: { type: String, default: undefined },
    variant: { type: String, default: 'primary' },
    size: { type: String, default: 'md' }, // sm 40 · md 48 · lg 56
    icon: { type: String, default: undefined }, // clase Iconify: 'icon-[solar--add-circle-linear]' (mejor desde `icons`)
    iconPos: { type: String, default: 'left' },
    iconOnly: Boolean, // disco: el label pasa a aria-label
    block: Boolean,
    loading: Boolean,
    disabled: Boolean,
    guardMs: { type: Number, default: 1000 }, // anti doble clic
    to: { type: [String, Object], default: undefined }, // con `to` se pinta como enlace (RouterLink) y conserva el estilo
});
const emit = defineEmits(['click']);

const guarded = ref(false);
let timer;
watch(
    () => props.loading,
    (now, before) => {
        if (before && !now) guarded.value = false;
    },
);

const onClick = (event) => {
    if (guarded.value || props.loading || props.disabled) return event.preventDefault();
    guarded.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (guarded.value = false), props.guardMs);
    emit('click', event);
};

const v = computed(() => buttonVariants[props.variant] ?? buttonVariants.primary);
const sizeClass = computed(() => (props.iconOnly ? ['!rounded-full !p-0', iconButtonSizes[props.size]] : buttonSizes[props.size]));
</script>

<template>
    <Button
        v-bind="{ ...$attrs, ...v.prime }"
        :as="to ? RouterLink : undefined"
        :to="to"
        :label="iconOnly ? undefined : label"
        :aria-label="iconOnly ? label : $attrs['aria-label']"
        :loading="loading"
        :disabled="disabled"
        :fluid="block"
        :icon-pos="iconPos"
        :icon="icon ? `${icon} ${iconSizeFor[size]}` : undefined"
        :class="['whitespace-nowrap leading-none', sizeClass, v.class]"
        @click="onClick"
    >
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </Button>
</template>
```
