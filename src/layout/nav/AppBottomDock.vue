<script setup>
import { AppModal } from '@/components/ui/overlays'

// Dock del celular (< 1024 px) como en el diseño: píldora flotante, el activo en esmeralda suave y, al centro,
// el botón flotante de la acción principal (`kind: 'fab'`). `kind: 'more'` abre "Todo Cobro Fácil" con el menú completo.
// Medidas como el dock de Blyfast (probado en dispositivo): 62 px de alto, máximo 380 px, radio 31 y pegado al área
// segura como las barras de iOS (por encima del indicador de inicio, sin dejar un hueco de más; sin área segura, a 10 px).
defineProps({
  items: { type: Array, required: true },
  menu: { type: Array, default: () => [] },
  counts: { type: Object, default: () => ({}) },
})
const moreOpen = defineModel('moreOpen', { type: Boolean, default: false })
</script>

<template>
  <!-- Como el dock de Blyfast: solo íconos; el activo se estira y dice su nombre; el botón principal es un círculo. -->
  <nav class="fixed inset-x-0 bottom-[max(10px,calc(var(--safe-bottom)-10px))] z-30 mx-auto flex h-[62px] w-[min(calc(100%-28px),380px)] items-center gap-0.5 rounded-[31px] bg-card p-1.5 shadow-dock lg:hidden" aria-label="Navegación principal">
    <template v-for="item in items" :key="item.to">
      <RouterLink
        v-if="item.kind === 'fab'"
        :to="{ name: item.to }"
        :aria-label="item.label"
        :title="item.label"
        :aria-current="item.active ? 'page' : undefined"
        :class="['mx-1 grid size-[50px] flex-[0_0_50px] place-items-center rounded-full bg-primary text-primary-foreground transition active:scale-95', item.active && 'shadow-[0_0_0_3px_var(--card),0_0_0_5px_var(--primary)]']"
      >
        <span :class="[item.icon, 'size-[23px]']" aria-hidden="true" />
      </RouterLink>

      <button
        v-else-if="item.kind === 'more'"
        type="button"
        :aria-label="item.label"
        :aria-expanded="moreOpen"
        :class="['flex h-[50px] min-w-0 items-center justify-center gap-[7px] rounded-[25px] text-[13px] font-semibold transition-all duration-200', item.active ? 'flex-[2.1_1_0] bg-primary-soft px-3.5 text-primary-soft-foreground' : 'flex-[1_1_0] px-1.5 text-muted-foreground']"
        @click="moreOpen = true"
      >
        <span :class="[item.icon, 'size-[22px] shrink-0']" aria-hidden="true" />
        <span v-if="item.active" class="truncate">{{ item.label }}</span>
      </button>

      <RouterLink
        v-else
        :to="{ name: item.to }"
        :aria-label="item.label"
        :aria-current="item.active ? 'page' : undefined"
        :class="['relative flex h-[50px] min-w-0 items-center justify-center gap-[7px] rounded-[25px] text-[13px] font-semibold transition-all duration-200', item.active ? 'flex-[2.1_1_0] bg-primary-soft px-3.5 text-primary-soft-foreground' : 'flex-[1_1_0] px-1.5 text-muted-foreground', item.needsConnection && 'opacity-45']"
      >
        <span :class="[item.icon, 'size-[22px] shrink-0']" aria-hidden="true" />
        <span v-if="item.active" class="truncate">{{ item.label }}</span>
        <span v-if="item.countKey && counts[item.countKey]" class="absolute right-[22%] top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background tabular-nums">{{ counts[item.countKey] }}</span>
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
