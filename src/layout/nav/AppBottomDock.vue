<script setup>
import { AppModal } from '@/components/ui/overlays'

// Dock del celular (< 1024 px) como en el diseño: píldora flotante, el activo en esmeralda suave y, al centro,
// el botón flotante de la acción principal (`kind: 'fab'`). `kind: 'more'` abre "Todo Cobro Fácil" con el menú completo.
// Compacto: 58 px de alto y máximo 380 px; pegado al área segura como el dock de Blyfast (por encima del indicador de
// inicio, sin dejar un hueco de más; sin área segura, a 10 px).
defineProps({
  items: { type: Array, required: true },
  menu: { type: Array, default: () => [] },
  counts: { type: Object, default: () => ({}) },
})
const moreOpen = defineModel('moreOpen', { type: Boolean, default: false })
</script>

<template>
  <!-- Ícono con su nombre debajo y el botón principal levantado al centro; compacto (58 px) y pegado al área segura. -->
  <nav class="fixed inset-x-0 bottom-[max(10px,calc(var(--safe-bottom)-10px))] z-30 mx-auto flex h-[58px] w-[min(calc(100%-28px),380px)] items-center justify-around rounded-[24px] bg-card px-1 shadow-dock lg:hidden" aria-label="Navegación principal">
    <template v-for="item in items" :key="item.to">
      <RouterLink
        v-if="item.kind === 'fab'"
        :to="{ name: item.to }"
        :aria-label="item.label"
        :title="item.label"
        :aria-current="item.active ? 'page' : undefined"
        class="-mt-[18px] grid size-[48px] flex-none place-items-center rounded-[17px] bg-primary text-primary-foreground shadow-[0_0_0_5px_var(--background)] transition active:scale-95"
      >
        <span :class="[item.icon, 'size-[23px]']" aria-hidden="true" />
      </RouterLink>

      <button
        v-else-if="item.kind === 'more'"
        type="button"
        :aria-expanded="moreOpen"
        :class="['flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-[16px] py-1 text-[10.5px] font-bold leading-none transition', item.active ? 'text-foreground' : 'text-muted-foreground']"
        @click="moreOpen = true"
      >
        <span :class="['grid h-[26px] w-11 place-items-center rounded-full', item.active && 'bg-primary-soft text-primary-soft-foreground']">
          <span :class="[item.icon, 'size-5']" aria-hidden="true" />
        </span>
        <span class="truncate">{{ item.label }}</span>
      </button>

      <RouterLink
        v-else
        :to="{ name: item.to }"
        :aria-current="item.active ? 'page' : undefined"
        :class="['relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-[16px] py-1 text-[10.5px] font-bold leading-none transition', item.active ? 'text-foreground' : 'text-muted-foreground', item.needsConnection && 'opacity-45']"
      >
        <span :class="['grid h-[26px] w-11 place-items-center rounded-full', item.active && 'bg-primary-soft text-primary-soft-foreground']">
          <span :class="[item.icon, 'size-5']" aria-hidden="true" />
        </span>
        <span class="max-w-full truncate px-0.5">{{ item.label }}</span>
        <span v-if="item.countKey && counts[item.countKey]" class="absolute right-[18%] -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background tabular-nums">{{ counts[item.countKey] }}</span>
      </RouterLink>
    </template>
  </nav>

  <AppModal v-model:visible="moreOpen" title="Todo Cobro Fácil">
    <div class="grid grid-cols-3 gap-2 pb-2">
      <RouterLink
        v-for="item in menu"
        :key="item.to"
        :to="{ name: item.to }"
        :class="['flex flex-col items-center gap-2 rounded-2xl px-2 py-3.5 text-center text-caption font-bold transition', item.active ? 'bg-primary-soft text-primary-soft-foreground' : 'bg-muted text-foreground active:bg-accent', item.needsConnection && 'opacity-45']"
      >
        <span :class="[item.icon, 'size-7']" aria-hidden="true" />
        <span class="leading-tight">{{ item.label }}</span>
        <span v-if="item.needsConnection" class="text-[10px] font-semibold text-muted-foreground">Necesita señal</span>
      </RouterLink>
    </div>
  </AppModal>
</template>
