<script setup>
import { AppButtonCollect, AppButtonIconCall, AppButtonIconNavigate, AppButtonIconWhatsApp } from '@/components/ui/buttons'
import { AppLoanStatus } from '@/components/ui/cobro'
import { AppCard } from '@/components/ui/display'
import { ClientIdentity } from '@/modules/clients/components'

// Un cliente por cobrar en la ruta del día: cuánto le toca, su estado y cómo contactarlo o llegar.
defineProps({ item: { type: Object, required: true } })
</script>

<template>
  <AppCard padding="sm">
    <div class="flex items-start gap-3">
      <ClientIdentity :name="item.client.name" :photo="item.client.photo_url" :detail="item.detail" class="min-w-0 flex-1" />
      <div class="flex shrink-0 flex-col items-end gap-1">
        <b class="font-display text-heading-sm tabular-nums">{{ item.amountLabel }}</b>
        <AppLoanStatus :status="item.state" />
      </div>
    </div>
    <p v-if="item.note" class="mt-2 text-caption text-muted-foreground">{{ item.note }}</p>
    <div class="mt-3 flex items-center gap-2">
      <AppButtonIconCall v-if="item.client.phone" :phone="item.client.phone" size="sm" />
      <AppButtonIconWhatsApp v-if="item.client.phone" :phone="item.client.phone" :message="item.whatsappMessage" size="sm" />
      <AppButtonIconNavigate v-if="item.mapHref" as="a" :href="item.mapHref" target="_blank" rel="noopener" size="sm" variant="muted" />
      <AppButtonCollect :to="item.collectTo" size="sm" class="ml-auto" />
    </div>
  </AppCard>
</template>
