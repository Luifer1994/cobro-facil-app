# AppProgress

Avance de un crédito, una ruta o la meta del día. Barra de 8 px; oro para metas, esmeralda para pagos.

**Archivo:** `starter/src/components/ui/display/AppProgress.vue` · **Grupo:** Datos

## Uso

```vue
<AppProgress :value="loan.pagado" :max="loan.total" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `value` | Number | `0` |  |
| `label` | String | `undefined` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppProgress } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppProgress.vue`

```vue
<script setup>
defineOptions({ inheritAttrs: false });
defineProps({ value: { type: Number, default: 0 }, label: { type: String, default: undefined } });
</script>

<template>
    <ProgressBar
        v-bind="$attrs"
        :value="value"
        :show-value="false"
        :aria-label="label"
        :pt="{ root: { class: '!bg-field' }, value: { class: '!bg-primary !rounded-full' } }"
    />
</template>
```
