# AppDistance

Distancia y tiempo estimado: "1,8 km · 6 min". meters y seconds son opcionales entre sí.

**Archivo:** `starter/src/components/ui/display/AppDistance.vue` · **Grupo:** Datos

## Uso

```vue
<AppDistance :meters="stop.distance" :minutes="2" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `meters` | Number | `undefined` |  |
| `seconds` | Number | `undefined` |  |
| `icon` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppDistance } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppDistance.vue`

```vue
<script setup>
import { computed } from 'vue';
import { distance, eta } from '@/lib';
import { AppIcon } from '@/components/ui/icons';

// Distancia y tiempo estimado: "1,8 km · 6 min". meters y seconds son opcionales entre sí.
const props = defineProps({
    meters: { type: Number, default: undefined },
    seconds: { type: Number, default: undefined },
    icon: Boolean,
});
const parts = computed(() => [props.meters != null && distance(props.meters), props.seconds != null && eta(props.seconds)].filter(Boolean));
</script>

<template>
    <span class="inline-flex items-center gap-1.5 text-body-sm tabular-nums text-muted-foreground">
        <AppIcon v-if="icon" name="navigate" size="sm" />
        <span>{{ parts.join(' · ') }}</span>
    </span>
</template>
```
