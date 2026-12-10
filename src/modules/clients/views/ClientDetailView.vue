<script setup>
import { AppLocationPicker } from '@/components/map'
import { AppButton, AppButtonIconCall, AppButtonIconEdit, AppButtonWhatsApp } from '@/components/ui/buttons'
import { AppLoanStatus } from '@/components/ui/cobro'
import { AppAvatar, AppBadge, AppCard, AppKeyValue, AppPageHeader } from '@/components/ui/display'
import { AppEmpty, AppLoading } from '@/components/ui/feedback'
import { useClientDetail } from '@/modules/clients/composables'

const { loading, notFound, client, documentLabel, since, status, data, location, photos, canUpdate, editTo, loans, canLend, lendTo } = useClientDetail()
</script>

<template>
  <AppLoading v-if="loading" variant="cards" :rows="3" />

  <AppEmpty v-else-if="notFound" title="No encontramos este cliente" description="Puede que lo hayan quitado. Vuelve al listado." />

  <template v-else>
    <AppPageHeader eyebrow="Clientes" :title="client.name" :description="since">
      <AppButtonWhatsApp v-if="client.phone" :phone="client.phone" class="hidden sm:inline-flex" />
      <AppButtonIconCall v-if="client.phone" :phone="client.phone" />
      <AppButtonIconEdit v-if="canUpdate" :to="editTo" />
    </AppPageHeader>

    <div class="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div class="flex flex-col gap-4">
        <AppCard>
          <div class="flex flex-wrap items-center gap-4">
            <AppAvatar :name="client.name" :src="client.photo_url" size="xl" />
            <div class="flex min-w-0 flex-col gap-2">
              <span class="text-body-sm text-muted-foreground">CC {{ documentLabel }}</span>
              <div class="flex flex-wrap gap-2">
                <AppBadge :label="status.label" :tone="status.tone" dot />
                <AppBadge v-if="client.occupation" :label="client.occupation" />
              </div>
            </div>
          </div>
        </AppCard>

        <AppCard title="Créditos" subtitle="En todas las rutas.">
          <ul v-if="loans.length" class="flex flex-col divide-y divide-border">
            <li v-for="loan in loans" :key="loan.id">
              <component :is="loan.to ? 'RouterLink' : 'div'" :to="loan.to" class="flex items-center justify-between gap-3 py-3">
                <span class="flex min-w-0 flex-col">
                  <b class="truncate text-body-sm">{{ loan.title }}</b>
                  <span class="truncate text-caption text-muted-foreground tabular-nums">{{ loan.detail }}</span>
                </span>
                <AppLoanStatus :status="loan.state" />
              </component>
            </li>
          </ul>
          <AppEmpty v-else icon="icon-[solar--hand-money-linear]" title="Aún no tiene créditos" description="Cuando le prestes, aquí verás su crédito, sus cuotas y cómo paga." />
          <AppButton v-if="canLend" label="Prestar" icon="icon-[solar--hand-money-linear]" :to="lendTo" class="mt-3" />
        </AppCard>

        <AppCard v-if="photos.length" title="Fotos">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <a v-for="photo in photos" :key="photo.field" :href="photo.url" target="_blank" rel="noopener" class="relative block aspect-[4/3] overflow-hidden rounded-xl bg-muted">
              <img :src="photo.url" :alt="`Foto: ${photo.title}`" class="size-full object-cover" loading="lazy" />
              <span class="absolute bottom-2 left-2 rounded-full bg-card px-2.5 py-0.5 text-caption font-semibold">{{ photo.title }}</span>
            </a>
          </div>
        </AppCard>
      </div>

      <div class="flex flex-col gap-4">
        <AppLocationPicker v-if="location" :model-value="location" readonly />
        <AppCard v-else tone="muted">
          <p class="text-body-sm text-muted-foreground">Sin pin de la casa. Edita el cliente para ponerlo en el mapa.</p>
        </AppCard>

        <AppCard title="Datos">
          <AppKeyValue :items="data" />
        </AppCard>
      </div>
    </div>
  </template>
</template>
