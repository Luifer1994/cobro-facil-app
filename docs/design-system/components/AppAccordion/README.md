# AppAccordion

Preguntas frecuentes y secciones plegables. items: [{ title, content, icon? }] · slot #item-<index> para contenido rico.

**Archivo:** `starter/src/components/ui/navigation/AppAccordion.vue` · **Grupo:** Navegación

## Uso

```vue
<AppAccordion :items="faqs" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |
| `multiple` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppAccordion } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppAccordion.vue`

```vue
<script setup>
// Preguntas frecuentes y secciones plegables. items: [{ title, content, icon? }] · slot #item-<index> para contenido rico.
defineProps({
    items: { type: Array, required: true },
    multiple: Boolean,
});
</script>

<template>
    <Accordion :multiple="multiple" :pt="{ root: { class: 'flex flex-col gap-2' } }">
        <AccordionPanel
            v-for="(item, index) in items"
            :key="item.title"
            :value="String(index)"
            :pt="{ root: { class: '!rounded-lg !border-0 bg-card overflow-hidden' } }"
        >
            <AccordionHeader :pt="{ root: { class: '!bg-transparent !px-5 !py-4 !text-body !font-medium !text-foreground' } }">
                <span class="flex items-center gap-3">
                    <span v-if="item.icon" :class="[item.icon, 'size-5 text-muted-foreground']" aria-hidden="true" />
                    {{ item.title }}
                </span>
            </AccordionHeader>
            <AccordionContent :pt="{ content: { class: '!bg-transparent !px-5 !pb-5 !pt-0 text-body-sm text-muted-foreground' } }">
                <slot :name="`item-${index}`" :item="item">{{ item.content }}</slot>
            </AccordionContent>
        </AccordionPanel>
    </Accordion>
</template>
```
