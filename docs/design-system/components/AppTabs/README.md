# AppTabs

Pestañas de página sobre Tabs + TabList + Tab. tabs: [{ value, label, count? }]. Los paneles los pone la vista según v-model (v-if / v-show).

**Archivo:** `starter/src/components/ui/tabs/AppTabs.vue` · **Grupo:** Navegación

## Uso

```vue
<AppTabs v-model="tab" :tabs="tabs" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `tabs` | Array | `—` |  · obligatorio |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTabs } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/tabs/AppTabs.vue`

```vue
<script setup>
// Pestañas de página sobre Tabs + TabList + Tab. tabs: [{ value, label, count? }].
// Los paneles los pone la vista según v-model (v-if / v-show).
defineOptions({ inheritAttrs: false });
defineProps({ tabs: { type: Array, required: true } });
const model = defineModel({ type: [String, Number], required: true });
</script>

<template>
    <Tabs v-bind="$attrs" v-model:value="model" scrollable>
        <TabList :pt="{ tabList: { class: '!bg-transparent gap-6' }, activeBar: { class: '!bg-foreground' } }">
            <Tab v-for="tab in tabs" :key="tab.value" :value="tab.value" class="!px-0 !text-body-sm whitespace-nowrap">
                {{ tab.label }}
                <span v-if="tab.count !== undefined" class="ml-1.5 rounded-full bg-muted px-2 py-0.5 text-caption tabular-nums">{{ tab.count }}</span>
            </Tab>
        </TabList>
    </Tabs>
</template>
```
