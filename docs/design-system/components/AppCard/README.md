# AppCard

Tarjeta del sistema: bg-card, radius-xl, sin borde; la separación la hace el color de superficie. padding: md 24px (default) · lg 28px · sm 16px. tone: card | muted | primary | accent.

**Archivo:** `starter/src/components/ui/display/AppCard.vue` · **Grupo:** Datos

## Uso

```vue
<AppCard title="Condiciones" subtitle="20 % · 24 cuotas diarias">
  <template #actions><AppButtonEdit size="sm" /></template>
  …
</AppCard>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `undefined` |  |
| `subtitle` | String | `undefined` |  |
| `padding` | String | `'md'` |  |
| `tone` | String | `'card'` |  |

**Slots:** `actions`, `footer`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppCard } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppCard.vue`

```vue
<script setup>
// Tarjeta del sistema: bg-card, radius-xl, sin borde; la separación la hace el color de superficie.
// padding: md 24px (default) · lg 28px · sm 16px. tone: card | muted | primary | accent.
defineOptions({ inheritAttrs: false });
defineProps({
    title: { type: String, default: undefined },
    subtitle: { type: String, default: undefined },
    padding: { type: String, default: 'md' },
    tone: { type: String, default: 'card' },
});
const pads = { sm: '!p-4', md: '!p-6', lg: '!p-7', none: '!p-0' };
const tones = {
    card: '',
    muted: '!bg-muted !shadow-none',
    primary: '!bg-primary !text-primary-foreground',
    accent: '!bg-accent !text-accent-foreground !shadow-none',
};
</script>

<template>
    <Card v-bind="$attrs" :class="['min-w-0', tones[tone]]" :pt="{ body: { class: [pads[padding], 'gap-4'] }, caption: { class: 'gap-0.5' } }">
        <template v-if="title || $slots.actions" #title>
            <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                    <h2 class="truncate text-heading-sm">{{ title }}</h2>
                    <p v-if="subtitle" class="text-body-sm font-normal text-muted-foreground">{{ subtitle }}</p>
                </div>
                <slot name="actions" />
            </div>
        </template>
        <template #content><slot /></template>
        <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    </Card>
</template>
```
