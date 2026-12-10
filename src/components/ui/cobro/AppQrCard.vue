<script setup>
import { money } from '@/lib/format';

// El QR del medio de pago que subió el negocio (imagen descargada de Nequi, Bancolombia…) con el valor a pagar.
defineProps({ method: { type: Object, required: true }, amount: { type: Number, default: 0 } });
</script>

<template>
    <div class="flex flex-col items-center gap-2 text-center">
        <div class="grid w-full max-w-60 place-items-center rounded-2xl bg-white p-3.5"><img :src="method.qr_url" :alt="`QR de ${method.label}`" class="w-full" /></div>
        <b class="font-display text-2xl tabular-nums">{{ money(amount) }}</b>
        <span class="text-sm text-muted-foreground">{{ method.label }} · {{ method.account }}</span>
    </div>
</template>
