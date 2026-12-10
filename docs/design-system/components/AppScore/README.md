# AppScore

Puntaje del cliente según cómo paga: A (siempre a tiempo) · B · C · D (mora frecuente). Lo calcula el backend.

**Archivo:** `starter/src/components/ui/cobro/AppScore.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppScore :value="client.score" size="lg" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | String | `'B'` |  |
| `size` | String | `'md'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppScore } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppScore.vue`

```vue
<script setup>
// Puntaje del cliente según cómo paga: A (siempre a tiempo) · B · C · D (mora frecuente). Lo calcula el backend.
defineProps({ value: { type: String, default: 'B' }, size: { type: String, default: 'md' } });
const tones = { A: 'bg-success-soft text-success', B: 'bg-primary-soft text-primary-soft-foreground', C: 'bg-warning-soft text-warning', D: 'bg-danger-soft text-danger' };
</script>

<template>
    <span :class="['inline-grid place-items-center font-display font-bold', tones[value], size === 'lg' ? 'size-13 rounded-2xl text-2xl' : 'size-7.5 rounded-[10px] text-sm']" :aria-label="`Puntaje ${value}`">{{ value }}</span>
</template>
```
