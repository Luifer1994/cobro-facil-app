# AppLogo

Logo completo: isotipo + "Cobro Fácil" (Sora 700). En prosa se escribe "Cobro Fácil", con tilde y separado. variant: color (sobre claro u oscuro, sigue los tokens) · white (sobre la bóveda esmeralda o fotos).

**Archivo:** `starter/src/components/ui/display/AppLogo.vue` · **Grupo:** Datos

## Uso

```vue
<AppLogo variant="color" :height="32" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `size` | String | `'md'` |  |
| `variant` | String | `'color'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLogo } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppLogo.vue`

```vue
<script setup>
import AppMark from '@/components/ui/display/AppMark.vue';

// Logo completo: isotipo + "Cobro Fácil" (Sora 700). En prosa se escribe "Cobro Fácil", con tilde y separado.
// variant: color (sobre claro u oscuro, sigue los tokens) · white (sobre la bóveda esmeralda o fotos).
defineProps({ size: { type: String, default: 'md' }, variant: { type: String, default: 'color' } });
const sizes = { sm: { mark: 'h-7', text: 'text-[18px]' }, md: { mark: 'h-9', text: 'text-[22px]' }, lg: { mark: 'h-12', text: 'text-[30px]' } };
</script>

<template>
    <span class="inline-flex items-center gap-2.5" aria-label="Cobro Fácil" role="img">
        <AppMark :kind="variant === 'white' ? 'white' : 'auto'" :class="sizes[size].mark" />
        <span :class="['font-display font-bold leading-none tracking-[-0.03em] whitespace-nowrap', sizes[size].text, variant === 'white' ? 'text-white' : 'text-foreground']" aria-hidden="true">
            Cobro <span :class="variant === 'white' ? 'text-accent' : 'text-primary'">Fácil</span>
        </span>
    </span>
</template>
```
