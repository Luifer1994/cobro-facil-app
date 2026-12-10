<script setup>
defineProps({
  items: { type: Array, required: true },
  counts: { type: Object, default: () => ({}) },
})
</script>

<template>
  <nav class="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md justify-between gap-1 rounded-full bg-card p-1 shadow-dock lg:hidden" aria-label="Navegación principal">
    <RouterLink v-for="item in items" :key="item.to" v-slot="{ href, navigate, isActive }" :to="{ name: item.to }" custom>
      <a
        :href="href"
        :aria-current="isActive ? 'page' : undefined"
        :class="['relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-semibold transition', isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground']"
        @click="navigate"
      >
        <span :class="[item.icon, 'size-5']" aria-hidden="true" />
        <span class="truncate">{{ item.label }}</span>
        <span v-if="item.countKey && counts[item.countKey]" class="absolute right-[18%] top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background tabular-nums">{{ counts[item.countKey] }}</span>
      </a>
    </RouterLink>
  </nav>
</template>
