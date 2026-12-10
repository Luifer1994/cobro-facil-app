<script setup>
import { computed } from 'vue';
import { initials } from '@/lib/format';

// Avatar con foto o iniciales. tone: accent (esmeralda suave) | muted. size: xs 24 · sm 32 · md 40 · lg 48 · xl 80
defineOptions({ inheritAttrs: false });
const props = defineProps({
    name: { type: String, default: '' },
    src: { type: String, default: null },
    size: { type: String, default: 'md' },
    tone: { type: String, default: 'accent' },
    online: Boolean,
});
const sizes = { xs: '!size-6 !text-[10px]', sm: '!size-8 !text-[11px]', md: '!size-10 !text-caption', lg: '!size-12 !text-label', xl: '!size-20 !text-heading-lg' };
const toneClass = computed(() => (props.tone === 'accent' ? '!bg-primary-soft !text-primary-soft-foreground' : '!bg-muted !text-foreground'));
</script>

<template>
    <span class="relative inline-flex shrink-0">
        <Avatar
            v-bind="$attrs"
            :image="src || undefined"
            :label="src ? undefined : initials(name)"
            shape="circle"
            :aria-label="name"
            :class="['font-bold', sizes[size], toneClass]"
        />
        <span v-if="online" class="absolute bottom-0 right-0 size-3 rounded-full border-2 border-card bg-success" aria-label="En línea" />
    </span>
</template>
