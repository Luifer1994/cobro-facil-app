# AppStepper

Pasos numerados con etiqueta (asistentes largos). current empieza en 1. Para progreso compacto en barras usa AppSteps. orientation: horizontal | vertical

**Archivo:** `starter/src/components/ui/navigation/AppStepper.vue` · **Grupo:** Navegación

## Uso

```vue
<AppStepper :steps="['Cliente', 'Condiciones', 'Entrega']" :current="2" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `steps` | Array | `—` |  · obligatorio |
| `current` | Number | `—` |  · obligatorio |
| `orientation` | String | `'horizontal'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppStepper } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppStepper.vue`

```vue
<script setup>
import { icons } from '@/components/ui/icons';

// Pasos numerados con etiqueta (asistentes largos). current empieza en 1.
// Para progreso compacto en barras usa AppSteps. orientation: horizontal | vertical
defineProps({
    steps: { type: Array, required: true },
    current: { type: Number, required: true },
    orientation: { type: String, default: 'horizontal' },
});
</script>

<template>
    <ol :class="['flex gap-3', orientation === 'vertical' ? 'flex-col' : 'items-start']">
        <li
            v-for="(step, index) in steps"
            :key="step"
            :aria-current="index + 1 === current ? 'step' : undefined"
            :class="['flex min-w-0 items-center gap-3', orientation === 'horizontal' && 'flex-1 flex-col text-center sm:flex-row sm:text-start']"
        >
            <span
                :class="[
                    'grid size-9 shrink-0 place-items-center rounded-full text-body-sm font-semibold tabular-nums',
                    index + 1 < current ? 'bg-primary text-primary-foreground' : index + 1 === current ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground',
                ]"
            >
                <span v-if="index + 1 < current" :class="[icons.check, 'size-5']" aria-hidden="true" />
                <template v-else>{{ index + 1 }}</template>
            </span>
            <span :class="['min-w-0 text-body-sm', index + 1 === current ? 'font-semibold text-foreground' : 'text-muted-foreground']">{{ step }}</span>
        </li>
    </ol>
</template>
```
