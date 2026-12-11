<script setup>
// Línea de tiempo vertical (pagos de un crédito, movimientos de caja, bitácora).
// items: [{ title, meta?, state: 'done' | 'current' | 'pending', icon?, image? (foto: miniatura que abre), to? + toLabel? (enlace) }]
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
            <div v-if="item.image || item.to" class="mt-2 flex items-center gap-3">
                <a v-if="item.image" :href="item.image" target="_blank" rel="noopener" class="block size-14 shrink-0 overflow-hidden rounded-lg bg-muted" aria-label="Ver la foto">
                    <img :src="item.image" alt="" class="size-full object-cover" loading="lazy" />
                </a>
                <RouterLink v-if="item.to" :to="item.to" class="text-caption font-semibold text-primary underline-offset-2 hover:underline">{{ item.toLabel ?? 'Ver' }}</RouterLink>
            </div>
        </template>
    </Timeline>
</template>
