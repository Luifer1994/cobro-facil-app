<script setup>
// Cómo contactar al negocio: celular y correo, uno por línea.
defineProps({
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
})
</script>

<template>
  <span class="flex min-w-0 flex-col">
    <span class="flex min-w-0 items-center gap-1.5 text-body-sm tabular-nums">
      <span class="icon-[solar--phone-linear] size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span class="truncate">{{ phone }}</span>
    </span>
    <span v-if="email" class="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
      <span class="icon-[solar--letter-linear] size-3.5 shrink-0" aria-hidden="true" />
      <span class="truncate">{{ email }}</span>
    </span>
  </span>
</template>
