<script setup>
import { useLegalLinks } from '@/modules/legal/composables'

// Va en el login: las tiendas revisan que los términos y la política se puedan abrir antes de entrar.
const { termsTo, privacyTo } = useLegalLinks()
</script>

<template>
  <p class="text-center text-caption text-muted-foreground">
    Al entrar aceptas los
    <RouterLink :to="termsTo" class="font-semibold text-foreground underline underline-offset-4">Términos y condiciones</RouterLink>
    y la
    <RouterLink :to="privacyTo" class="font-semibold text-foreground underline underline-offset-4">Política de privacidad</RouterLink>.
  </p>
</template>
