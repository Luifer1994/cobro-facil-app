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
