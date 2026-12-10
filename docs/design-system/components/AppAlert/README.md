# AppAlert

Aviso en línea sobre Message. tone: info | success | warning | danger | accent. Siempre con ícono.

**Archivo:** `starter/src/components/ui/feedback/AppAlert.vue` · **Grupo:** Feedback

## Uso

```vue
<AppAlert tone="warn" icon="history">No pagó ayer…</AppAlert>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `tone` | String | `'info'` |  |
| `title` | String | `undefined` |  |
| `icon` | String | `undefined` |  |

**Slots:** `action`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppAlert } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppAlert.vue`

```vue
<script setup>
// Aviso en línea sobre Message. tone: info | success | warning | danger | accent. Siempre con ícono.
defineOptions({ inheritAttrs: false });
defineProps({
    tone: { type: String, default: 'info' },
    title: { type: String, default: undefined },
    icon: { type: String, default: undefined },
});
const tones = {
    info: { cls: '!bg-info-soft !text-info', icon: 'icon-[solar--info-circle-linear]' },
    success: { cls: '!bg-success-soft !text-success', icon: 'icon-[solar--check-circle-linear]' },
    warning: { cls: '!bg-warning-soft !text-warning', icon: 'icon-[solar--danger-triangle-linear]' },
    danger: { cls: '!bg-danger-soft !text-danger', icon: 'icon-[solar--danger-circle-linear]' },
    accent: { cls: '!bg-accent-soft !text-foreground', icon: 'icon-[solar--shield-check-linear]' },
};
</script>

<template>
    <Message v-bind="$attrs" :class="['!border-0 !outline-0', tones[tone].cls]" :pt="{ content: { class: '!items-start !gap-3 !p-4' } }">
        <template #icon>
            <span :class="[icon ?? tones[tone].icon, 'mt-0.5 size-5 shrink-0']" aria-hidden="true" />
        </template>
        <div class="flex min-w-0 flex-col gap-1">
            <p v-if="title" class="text-body-sm font-semibold">{{ title }}</p>
            <div class="text-body-sm font-normal text-foreground"><slot /></div>
            <div v-if="$slots.action" class="mt-2"><slot name="action" /></div>
        </div>
    </Message>
</template>
```
