# AppButtonHold

Botón que solo se activa si se mantiene presionado `duration` ms (anular un pago o marcar incobrable: evita activarlo al guardar el celular en el bolsillo). Anillo de progreso alrededor.

**Archivo:** `starter/src/components/ui/buttons/AppButtonHold.vue` · **Grupo:** Acciones

## Uso

```vue
<AppButtonHold label="Mantén para anular el pago" :duration="2000" @confirm="voidPayment" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `ariaLabel` | String | `undefined` |  |
| `icon` | String | `undefined` |  |
| `duration` | Number | `3000` |  |
| `done` | Boolean | `false` |  |

**Eventos:** `complete`, `cancel`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonHold } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonHold.vue`

```vue
<script setup>
import { onBeforeUnmount, ref } from 'vue';

// Botón que solo se activa si se mantiene presionado `duration` ms (anular un pago o marcar incobrable: evita
// activarlo al guardar el celular en el bolsillo). Anillo de progreso alrededor.
defineOptions({ inheritAttrs: false });
const props = defineProps({
    label: { type: String, required: true },
    ariaLabel: { type: String, default: undefined },
    icon: { type: String, default: undefined },
    duration: { type: Number, default: 3000 },
    done: Boolean,
});
const emit = defineEmits(['complete', 'cancel']);

const progress = ref(0);
const holding = ref(false);
let frame = 0;
let startedAt = 0;

const tick = (now) => {
    progress.value = Math.min(100, ((now - startedAt) / props.duration) * 100);
    if (progress.value >= 100) {
        holding.value = false;
        emit('complete');
        return;
    }
    frame = requestAnimationFrame(tick);
};

const press = (event) => {
    if (props.done) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    holding.value = true;
    startedAt = performance.now();
    frame = requestAnimationFrame(tick);
};

const release = () => {
    if (!holding.value) return;
    cancelAnimationFrame(frame);
    holding.value = false;
    progress.value = 0;
    emit('cancel');
};

onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
    <button
        v-bind="$attrs"
        type="button"
        :aria-label="ariaLabel ?? label"
        :class="[
            'relative inline-grid size-16 touch-none select-none place-items-center rounded-full bg-destructive text-destructive-foreground shadow-pop ring-6 ring-danger-soft transition',
            holding && 'scale-95',
            done && 'animate-sos-pulse',
        ]"
        @pointerdown.prevent="press"
        @pointerup="release"
        @pointercancel="release"
        @pointerleave="release"
        @contextmenu.prevent
    >
        <svg class="pointer-events-none absolute -inset-1.5 size-[calc(100%+12px)] -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
            <circle
                cx="38"
                cy="38"
                r="35"
                pathLength="100"
                fill="none"
                stroke="currentColor"
                class="text-danger"
                stroke-width="4"
                stroke-linecap="round"
                stroke-dasharray="100"
                :stroke-dashoffset="100 - progress"
            />
        </svg>
        <span class="relative grid place-items-center gap-0.5 text-caption font-extrabold tracking-wide">
            <span v-if="icon" :class="[icon, 'size-5']" aria-hidden="true" />
            {{ label }}
        </span>
    </button>
</template>
```
