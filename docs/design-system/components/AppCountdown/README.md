# AppCountdown

Cuenta regresiva (reenviar código, aceptar oferta). Emite done al llegar a 0. ring: anillo de progreso alrededor de la cifra.

**Archivo:** `starter/src/components/ui/display/AppCountdown.vue` · **Grupo:** Datos

## Uso

```vue
<AppCountdown :seconds="60" ring @done="canResend = true" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `seconds` | Number | `—` |  · obligatorio |
| `ring` | Boolean | `false` |  |
| `label` | String | `undefined` |  |

**Eventos:** `done`

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppCountdown } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppCountdown.vue`

```vue
<script setup>
import { computed, watch } from 'vue';
import { clock } from '@/lib';
import { useCountdown } from '@/composables';

// Cuenta regresiva (reenviar código, aceptar oferta). Emite done al llegar a 0.
// ring: anillo de progreso alrededor de la cifra.
const props = defineProps({
    seconds: { type: Number, required: true },
    ring: Boolean,
    label: { type: String, default: undefined },
});
const emit = defineEmits(['done']);
const { remaining, isDone, start } = useCountdown(props.seconds, { autoStart: true });
watch(isDone, (done) => done && emit('done'));
const progress = computed(() => remaining.value / props.seconds);
const C = 2 * Math.PI * 22;
defineExpose({ restart: () => start(props.seconds) });
</script>

<template>
    <span class="inline-flex items-center gap-2" role="timer" :aria-label="label ? `${label}: ${clock(remaining)}` : clock(remaining)">
        <span v-if="ring" class="relative grid size-14 place-items-center">
            <svg viewBox="0 0 48 48" class="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r="22" class="fill-none stroke-muted" stroke-width="3" />
                <circle
                    cx="24" cy="24" r="22" class="fill-none stroke-primary transition-[stroke-dashoffset] duration-1000 ease-linear"
                    stroke-width="3" stroke-linecap="round" :stroke-dasharray="C" :stroke-dashoffset="C * (1 - progress)"
                />
            </svg>
            <span class="text-body-sm font-semibold tabular-nums">{{ clock(remaining) }}</span>
        </span>
        <span v-else class="text-body-sm font-semibold tabular-nums">{{ clock(remaining) }}</span>
        <span v-if="label" class="text-body-sm text-muted-foreground">{{ label }}</span>
    </span>
</template>
```
