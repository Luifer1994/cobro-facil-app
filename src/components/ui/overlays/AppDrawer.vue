<script setup>
import { computed } from 'vue';
import { useIsMobile } from '@/composables/ui';

// Panel lateral sobre Drawer. En celular sale desde abajo (`mobileBottom`) o a pantalla completa.
defineOptions({ inheritAttrs: false });
const props = defineProps({ title: { type: String, default: undefined }, position: { type: String, default: 'right' }, mobileBottom: Boolean });
const visible = defineModel('visible', { type: Boolean, default: false });
const isMobile = useIsMobile();
const pos = computed(() => (isMobile.value && props.mobileBottom ? 'bottom' : props.position));
</script>

<template>
    <Drawer
        v-bind="$attrs"
        v-model:visible="visible"
        :header="title"
        :position="pos"
        :pt="{
            root: { class: [pos === 'bottom' ? '!h-auto !max-h-[85dvh] !rounded-t-xl' : '!w-[min(22rem,88vw)]'] },
            mask: { class: '!bg-overlay' },
        }"
    >
        <slot />
        <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    </Drawer>
</template>
