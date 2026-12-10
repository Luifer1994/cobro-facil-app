# AppMark

Isotipo Cobro Fácil: la C de cobro que se cierra con un chulo (cuota pagada). SVG en línea para que siga los tokens sin `dark:`: auto = arco `primary` + chulo `accent`. kind fijo para fondos especiales: white (sobre la bóveda esmeralda o fotos), app (ícono con fondo). Los archivos de public/brand son para fuera de la app (tiendas, redes, correo).

**Archivo:** `starter/src/components/ui/display/AppMark.vue` · **Grupo:** Datos

## Uso

```vue
<AppMark :size="40" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `kind` | String | `'auto'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppMark } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppMark.vue`

```vue
<script setup>
import { computed } from 'vue';

// Isotipo Cobro Fácil: la C de cobro que se cierra con un chulo (cuota pagada).
// SVG en línea para que siga los tokens sin `dark:`: auto = arco `primary` + chulo `accent`.
// kind fijo para fondos especiales: white (sobre la bóveda esmeralda o fotos), app (ícono con fondo).
// Los archivos de public/brand son para fuera de la app (tiendas, redes, correo).
const props = defineProps({ kind: { type: String, default: 'auto' } });
const tones = { auto: ['stroke-primary', 'stroke-accent'], white: ['stroke-white', 'stroke-accent'] };
const tone = computed(() => tones[props.kind] ?? tones.auto);
</script>

<template>
    <span class="inline-flex leading-none" role="img" aria-label="Cobro Fácil">
        <svg viewBox="0 0 48 48" class="h-full w-auto" aria-hidden="true">
            <rect v-if="kind === 'app'" width="48" height="48" rx="13" class="fill-primary" />
            <path :class="kind === 'app' ? 'stroke-white' : tone[0]" d="M35.3 12.7A16 16 0 1 0 35.3 35.3" fill="none" stroke-width="6.4" stroke-linecap="round" />
            <path :class="tone[1]" d="M16.6 24.6l5.8 5.6 18.1-18.6" fill="none" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    </span>
</template>
```
