<script setup>
// Paginador en pills sobre Paginator. API simple: page (1-based), limit, total → @update:page.
defineOptions({ inheritAttrs: false });
const props = defineProps({ page: { type: Number, default: 1 }, limit: { type: Number, default: 10 }, total: { type: Number, default: 0 } });
const emit = defineEmits(['update:page']);
const onPage = (event) => emit('update:page', event.page + 1);
</script>

<template>
    <div class="flex flex-wrap items-center justify-between gap-3 px-1">
        <span class="text-caption text-muted-foreground tabular-nums">
            {{ total ? (page - 1) * limit + 1 : 0 }}–{{ Math.min(total, page * limit) }} de {{ total }}
        </span>
        <Paginator
            v-bind="$attrs"
            :first="(props.page - 1) * props.limit"
            :rows="limit"
            :total-records="total"
            template="PrevPageLink PageLinks NextPageLink"
            :page-link-size="5"
            :pt="{ root: { class: '!bg-transparent !p-0' }, page: ({ context }) => ({ class: ['!size-8 !min-w-8 !text-[13px] tabular-nums', context.active && '!bg-primary !text-primary-foreground'] }) }"
            @page="onPage"
        />
    </div>
</template>
