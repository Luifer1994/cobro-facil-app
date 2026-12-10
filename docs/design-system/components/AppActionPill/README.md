# AppActionPill

Acción principal dentro de una hoja ("Cobrar a Deimer · 180 m" en la hoja de Mi ruta): píldora `muted` con disco esmeralda a la izquierda, texto y chevrons que se desvanecen. Renderiza <button>, o <a>/<RouterLink> si recibe `href` o `to`.

**Archivo:** `starter/src/components/ui/buttons/AppActionPill.vue` · **Grupo:** Acciones

## Uso

```vue
<AppActionPill label="Cobrar a Deimer" sublabel="180 m · cuota de hoy $ 12.000" icon="icon-[solar--wallet-money-linear]" @click="collect" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `icon` | String | `—` |  · obligatorio |
| `to` | [String, Object] | `undefined` |  |
| `href` | String | `undefined` |  |
| `loading` | Boolean | `false` |  |
| `disabled` | Boolean | `false` |  |

**Eventos:** `click`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppActionPill } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppActionPill.vue`

```vue
<script setup>
// Acción principal dentro de una hoja ("Cobrar a Deimer · 180 m" en la hoja de Mi ruta):
// píldora `muted` con disco esmeralda a la izquierda, texto y chevrons que se desvanecen.
// Renderiza <button>, o <a>/<RouterLink> si recibe `href` o `to`.
import { computed } from 'vue';

defineOptions({ inheritAttrs: false });
const props = defineProps({
    label: { type: String, required: true },
    icon: { type: String, required: true },
    to: { type: [String, Object], default: undefined },
    href: { type: String, default: undefined },
    loading: Boolean,
    disabled: Boolean,
});
const emit = defineEmits(['click']);
const tag = computed(() => (props.to ? 'RouterLink' : props.href ? 'a' : 'button'));
const onClick = (event) => {
    if (props.loading || props.disabled) return event.preventDefault();
    emit('click', event);
};
</script>

<template>
    <component
        :is="tag"
        v-bind="$attrs"
        :to="to"
        :href="href"
        :type="tag === 'button' ? 'button' : undefined"
        :disabled="tag === 'button' ? disabled || loading : undefined"
        :aria-busy="loading || undefined"
        class="group flex h-[68px] w-full items-center gap-4 rounded-full bg-muted py-2 pl-2 pr-5 text-left text-[15px] font-semibold text-foreground transition active:scale-[0.99] disabled:opacity-50"
        @click="onClick"
    >
        <span class="grid size-[52px] shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <span :class="[loading ? 'icon-[solar--refresh-linear] animate-spin' : icon, 'size-[22px]']" aria-hidden="true" />
        </span>
        <span class="min-w-0 flex-1 truncate">{{ label }}</span>
        <span class="flex items-center" aria-hidden="true">
            <span class="icon-[solar--alt-arrow-right-linear] -mr-1.5 size-5 opacity-20 transition group-hover:translate-x-0.5" />
            <span class="icon-[solar--alt-arrow-right-linear] -mr-1.5 size-5 opacity-50 transition group-hover:translate-x-1" />
            <span class="icon-[solar--alt-arrow-right-linear] size-5 transition group-hover:translate-x-1.5" />
        </span>
    </component>
</template>
```
