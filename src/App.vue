<script setup>
import { AppConfirmDialog, AppToast } from '@/components/ui/global'
import { useSessionSync } from '@/modules/auth/composables'

useSessionSync()
</script>

<template>
  <RouterView />
  <AppToast />
  <AppConfirmDialog />
</template>
