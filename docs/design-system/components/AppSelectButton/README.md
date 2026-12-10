# AppSelectButton

Segmentado en pill sobre SelectButton. Opciones: { label, value, icon? }. Segmentado: pista `muted` y el elegido en `card` (Hoy / Semana / Mes, Nuevo / Ya existe).

**Archivo:** `starter/src/components/ui/inputs/AppSelectButton.vue` · **Grupo:** Formularios

## Uso

```vue
<AppSelectButton v-model="range" :options="ranges" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `options` | Array | `() => []` |  |
| `size` | String | `'lg'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSelectButton } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppSelectButton.vue`

```vue
<script setup>
// Segmentado en pill sobre SelectButton. Opciones: { label, value, icon? }.
// Segmentado: pista `muted` y el elegido en `card` (Hoy / Semana / Mes, Nuevo / Ya existe).
defineOptions({ inheritAttrs: false });
defineProps({ options: { type: Array, default: () => [] }, size: { type: String, default: 'lg' } });
</script>

<template>
    <SelectButton
        v-bind="$attrs"
        :options="options"
        option-label="label"
        option-value="value"
        :allow-empty="false"
        :pt="{
            root: { class: 'grid w-full auto-cols-fr grid-flow-col gap-1 !rounded-full bg-muted p-1' },
            pcToggleButton: {
                root: ({ context }) => ({
                    class: [
                        '!rounded-full !border-0 font-semibold',
                        size === 'lg' ? '!h-14 !text-[15px]' : '!h-10 !text-[13px]',
                        context.active ? '!bg-card !text-foreground' : '!bg-transparent !text-muted-foreground',
                    ],
                }),
                content: { class: '!bg-transparent !shadow-none gap-2' },
            },
        }"
    >
        <template #option="{ option }">
            <span
                v-if="option.icon && size === 'lg'"
                :class="['-ml-2 grid size-10 place-items-center rounded-full', option.value === $attrs.modelValue ? 'bg-primary-soft' : 'bg-muted']"
            >
                <span :class="[option.icon, 'size-5']" aria-hidden="true" />
            </span>
            <span>{{ option.label }}</span>
        </template>
    </SelectButton>
</template>
```
