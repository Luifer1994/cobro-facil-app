<script setup>
import { computed } from 'vue';
import { initials } from '@/lib/format';

// Avatar con foto o iniciales. tone: accent (esmeralda suave) | muted. size: xs 28 · sm 36 · md 48 · lg 56 · xl 96
defineOptions({ inheritAttrs: false });
const props = defineProps({
    name: { type: String, default: '' },
    src: { type: String, default: null },
    size: { type: String, default: 'md' },
    tone: { type: String, default: 'accent' },
    online: Boolean,
});
const sizes = { xs: '!size-7 !text-[11px]', sm: '!size-9 !text-caption', md: '!size-12 !text-label', lg: '!size-14 !text-heading-sm', xl: '!size-24 !text-display-sm' };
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
