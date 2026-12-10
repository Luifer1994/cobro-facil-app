# AppInputOtp

Código de verificación (OTP). 6 casillas numéricas grandes, una por dígito.

**Archivo:** `starter/src/components/ui/inputs/AppInputOtp.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputOtp v-model="code" :length="6" @complete="verify" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `length` | Number | `6` |  |
| `invalid` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputOtp } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputOtp.vue`

```vue
<script setup>
// Código de verificación (OTP). 6 casillas numéricas grandes, una por dígito.
defineOptions({ inheritAttrs: false });
defineProps({ length: { type: Number, default: 6 }, invalid: Boolean });
</script>

<template>
    <InputOtp
        v-bind="$attrs"
        :length="length"
        :invalid="invalid"
        integer-only
        :pt="{
            root: { class: 'justify-center gap-2' },
            pcInputText: { root: { class: '!h-14 !w-12 !rounded-md !p-0 text-center !text-heading-lg tabular-nums sm:!w-14' } },
        }"
    />
</template>
```
