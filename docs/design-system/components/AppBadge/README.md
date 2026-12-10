# AppBadge

Estado en pill. Nunca color solo: lleva palabra y punto o ícono. tone: neutral | success | warning | danger | info | accent | primary

**Archivo:** `starter/src/components/ui/display/AppBadge.vue` · **Grupo:** Datos

## Uso

```vue
<AppLoanStatus :status="loan.estado" />  <!-- al-dia | atrasado | mora | pagado | renovado | incobrable -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `tone` | String | `'neutral'` |  |
| `icon` | String | `undefined` |  |
| `dot` | Boolean | `false` |  |

**Slots:** `icon`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppBadge } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppBadge.vue`

```vue
<script setup>
// Estado en pill. Nunca color solo: lleva palabra y punto o ícono.
// tone: neutral | success | warning | danger | info | accent | primary
defineOptions({ inheritAttrs: false });
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'neutral' },
    icon: { type: String, default: undefined },
    dot: Boolean,
});
const tones = {
    neutral: '!bg-muted !text-foreground',
    success: '!bg-success-soft !text-success',
    warning: '!bg-warning-soft !text-warning',
    danger: '!bg-danger-soft !text-danger',
    info: '!bg-info-soft !text-info',
    accent: '!bg-accent !text-accent-foreground',
    primary: '!bg-primary !text-primary-foreground',
};
</script>

<template>
    <Tag v-bind="$attrs" :class="['whitespace-nowrap', tones[tone]]">
        <slot name="icon">
            <span v-if="dot" class="size-1.5 rounded-full bg-current" aria-hidden="true" />
            <span v-else-if="icon" :class="[icon, 'size-4']" aria-hidden="true" />
        </slot>
        <span>{{ label }}</span>
    </Tag>
</template>
```
