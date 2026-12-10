# AppModal

Diálogo sobre Dialog: centrado desde 768px, hoja inferior en celular. `closable=false` para modales obligatorios (aprobar un crédito sobre el tope). tone="danger" pone la franja roja (anular un pago).

**Archivo:** `starter/src/components/ui/overlays/AppModal.vue` · **Grupo:** Overlays

## Uso

```vue
<AppModal v-model:visible="open" title="Recargar base">…</AppModal>
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `title` | String | `undefined` |  |
| `description` | String | `undefined` |  |
| `closable` | Boolean | `true` |  |
| `size` | String | `'md'` | md 480px · lg 640px |
| `tone` | String | `'default'` |  |

**Slots:** `footer`, `header`, `default`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppModal } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppModal.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables';

// Diálogo sobre Dialog: centrado desde 768px, hoja inferior en celular.
// `closable=false` para modales obligatorios (aprobar un crédito sobre el tope). tone="danger" pone la franja roja (anular un pago).
defineOptions({ inheritAttrs: false });
const props = defineProps({
    title: { type: String, default: undefined },
    description: { type: String, default: undefined },
    closable: { type: Boolean, default: true },
    size: { type: String, default: 'md' }, // md 480px · lg 640px
    tone: { type: String, default: 'default' },
});
const visible = defineModel('visible', { type: Boolean, default: false });
const isMobile = useIsMobile();
const width = computed(() => (isMobile.value ? '100vw' : props.size === 'lg' ? '40rem' : '30rem'));
</script>

<template>
    <Dialog
        v-bind="$attrs"
        v-model:visible="visible"
        modal
        :header="title"
        :closable="closable"
        :close-on-escape="closable"
        :dismissable-mask="closable"
        :draggable="false"
        :position="isMobile ? 'bottom' : 'center'"
        :style="{ width, maxWidth: '100vw' }"
        :pt="{
            root: { class: [isMobile && '!m-0 !rounded-b-none !pb-[env(safe-area-inset-bottom)]', tone === 'danger' && '!border-t-[6px] !border-t-destructive'] },
            mask: { class: '!bg-overlay' },
        }"
    >
        <p v-if="description" class="-mt-1 mb-4 text-body-sm text-muted-foreground">{{ description }}</p>
        <slot />
        <template v-if="$slots.header" #header><slot name="header" /></template>
        <template v-if="$slots.footer" #footer>
            <div class="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end"><slot name="footer" /></div>
        </template>
    </Dialog>
</template>
```
