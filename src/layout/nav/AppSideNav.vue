<script setup>
import { AppLogo, AppMark } from '@/components/ui/display'

defineProps({
  groups: { type: Array, required: true },
  workspace: { type: Object, required: true },
  home: { type: String, default: 'dashboard' },
  counts: { type: Object, default: () => ({}) },
})
</script>

<template>
  <aside class="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col gap-3 overflow-y-auto bg-card px-2 py-4 [scrollbar-width:none] lg:flex xl:w-60 xl:px-3" aria-label="Navegación principal">
    <RouterLink :to="{ name: home }" aria-label="Cobro Fácil, inicio" class="flex justify-center px-1.5 xl:justify-start">
      <AppMark class="h-8 xl:hidden" />
      <span class="hidden xl:inline-flex"><AppLogo size="sm" /></span>
    </RouterLink>
    <div class="hidden items-center gap-2 rounded-xl bg-muted p-2 xl:flex">
      <span class="grid size-8 place-items-center rounded-[10px] text-sm bg-hero font-display font-extrabold text-accent">{{ workspace.short }}</span>
      <span class="min-w-0">
        <b class="block truncate text-sm">{{ workspace.name }}</b>
        <span class="block truncate text-xs text-muted-foreground">{{ workspace.kind }}</span>
      </span>
    </div>
    <nav class="flex flex-col gap-0.5">
      <template v-for="group in groups" :key="group.name">
        <p v-if="group.name" class="hidden px-3 pb-1 pt-2.5 text-[10.5px] font-bold uppercase tracking-[.08em] text-muted-foreground xl:block">{{ group.name }}</p>
        <RouterLink v-for="item in group.items" :key="item.to" v-slot="{ href, navigate, isActive }" :to="{ name: item.to }" custom>
          <a
            v-tooltip.right="item.label"
            :href="href"
            :aria-label="item.label"
            :aria-current="isActive ? 'page' : undefined"
            :class="['relative flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition xl:h-9 xl:flex-row xl:gap-2.5 xl:px-2.5 xl:py-0 xl:text-[13px]', isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground', item.needsConnection && 'opacity-45']"
            @click="navigate"
          >
            <span :class="[item.icon, 'size-5 shrink-0 xl:size-[18px]']" aria-hidden="true" />
            <span class="truncate">{{ item.label }}</span>
            <span v-if="item.needsConnection" class="icon-[solar--signal-zero-linear] hidden size-3.5 shrink-0 xl:ml-auto xl:block" aria-label="Necesita conexión" />
            <span v-if="item.countKey && counts[item.countKey]" class="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-extrabold text-accent-foreground tabular-nums xl:static xl:ml-auto">{{ counts[item.countKey] }}</span>
          </a>
        </RouterLink>
      </template>
    </nav>
  </aside>
</template>
