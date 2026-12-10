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
            <AccordionHeader :pt="{ root: { class: '!bg-transparent !px-4 !py-3 !text-body-sm !font-semibold !text-foreground' } }">
                <span class="flex items-center gap-3">
                    <span v-if="item.icon" :class="[item.icon, 'size-5 text-muted-foreground']" aria-hidden="true" />
                    {{ item.title }}
                </span>
            </AccordionHeader>
            <AccordionContent :pt="{ content: { class: '!bg-transparent !px-4 !pb-4 !pt-0 text-body-sm text-muted-foreground' } }">
                <slot :name="`item-${index}`" :item="item">{{ item.content }}</slot>
            </AccordionContent>
        </AccordionPanel>
    </Accordion>
</template>
