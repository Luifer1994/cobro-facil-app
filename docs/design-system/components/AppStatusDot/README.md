# AppStatusDot

Punto de estado con texto (en línea, conectado, ocupado…). pulse para "en vivo". tone: success | warning | danger | info | neutral | accent

**Archivo:** `starter/src/components/ui/display/AppStatusDot.vue` · **Grupo:** Datos

## Uso

```vue
<AppStatusDot tone="success" label="En ruta" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `label` | String | `—` |  · obligatorio |
| `tone` | String | `'success'` |  |
| `pulse` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppStatusDot } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppStatusDot.vue`

```vue
<script setup>
// Punto de estado con texto (en línea, conectado, ocupado…). pulse para "en vivo".
// tone: success | warning | danger | info | neutral | accent
defineProps({
    label: { type: String, required: true },
    tone: { type: String, default: 'success' },
    pulse: Boolean,
});
const tones = { success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', info: 'bg-info', neutral: 'bg-muted-foreground', accent: 'bg-accent' };
</script>

<template>
    <span class="inline-flex items-center gap-2 text-body-sm">
        <span class="relative flex size-2.5">
            <span v-if="pulse" :class="['absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden', tones[tone]]" />
            <span :class="['relative inline-flex size-2.5 rounded-full', tones[tone]]" />
        </span>
        <span>{{ label }}</span>
    </span>
</template>
```
