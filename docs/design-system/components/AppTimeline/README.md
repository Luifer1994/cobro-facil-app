# AppTimeline

Línea de tiempo vertical (pagos de un crédito, movimientos de caja, bitácora). items: [{ title, meta?, state: 'done' | 'current' | 'pending', icon? }]

**Archivo:** `starter/src/components/ui/display/AppTimeline.vue` · **Grupo:** Datos

## Uso

```vue
<AppTimeline :items="pagos" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTimeline } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/display/AppTimeline.vue`

```vue
<script setup>
// Línea de tiempo vertical (pagos de un crédito, movimientos de caja, bitácora).
// items: [{ title, meta?, state: 'done' | 'current' | 'pending', icon? }]
defineOptions({ inheritAttrs: false });
defineProps({ items: { type: Array, required: true } });
</script>

<template>
    <Timeline v-bind="$attrs" :value="items" :pt="{ eventOpposite: { class: '!hidden' }, eventContent: { class: '!pb-4 !px-3' } }">
        <template #marker="{ item }">
            <span
                :class="[
                    'grid size-7 place-items-center rounded-full',
                    item.state === 'done' && 'bg-foreground text-background',
                    item.state === 'current' && 'bg-primary text-primary-foreground ring-4 ring-primary-soft',
                    item.state === 'pending' && 'bg-muted text-muted-foreground',
                ]"
            >
                <span v-if="item.state === 'done'" class="icon-[solar--check-read-linear] size-4" aria-hidden="true" />
                <span v-else-if="item.state === 'current' && item.icon" :class="[item.icon, 'size-4']" aria-hidden="true" />
            </span>
        </template>
        <template #connector="{ item }">
            <span :class="['w-0.5 grow', item.state === 'done' ? 'bg-foreground' : 'bg-border']" />
        </template>
        <template #content="{ item }">
            <p :class="['text-body-sm', item.state === 'pending' ? 'text-muted-foreground' : 'font-semibold']">{{ item.title }}</p>
            <p v-if="item.meta" class="text-caption text-muted-foreground">{{ item.meta }}</p>
        </template>
    </Timeline>
</template>
```
