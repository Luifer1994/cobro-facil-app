# AppSteps

Progreso de pasos (registro del negocio, nuevo crédito). current empieza en 1. steps: número de pasos o arreglo de etiquetas.

**Archivo:** `starter/src/components/ui/display/AppSteps.vue` · **Grupo:** Datos

## Uso

```vue
<AppStepper :steps="['Cliente', 'Condiciones', 'Entrega']" :current="2" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `steps` | [Number, Array] | `—` |  · obligatorio |
| `current` | Number | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSteps } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppSteps.vue`

```vue
<script setup>
// Progreso de pasos (registro del negocio, nuevo crédito). current empieza en 1.
// steps: número de pasos o arreglo de etiquetas.
defineProps({ steps: { type: [Number, Array], required: true }, current: { type: Number, required: true } });
</script>

<template>
    <ol class="flex gap-2" :aria-label="`Paso ${current} de ${Array.isArray(steps) ? steps.length : steps}`">
        <li
            v-for="(step, index) in Array.isArray(steps) ? steps : Array.from({ length: steps })"
            :key="index"
            :aria-current="index + 1 === current ? 'step' : undefined"
            :class="['flex flex-1 flex-col gap-2 text-caption font-semibold', index + 1 === current ? 'text-foreground' : 'text-muted-foreground']"
        >
            <span :class="['h-1.5 rounded-full', index + 1 <= current ? 'bg-primary' : 'bg-muted']" />
            <span v-if="step">{{ index + 1 }}. {{ step }}</span>
        </li>
    </ol>
</template>
```
