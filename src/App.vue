<script setup>
import { AppConfirmDialog, AppToast } from '@/components/ui/global'
import { usePushRegistration, useSessionSync } from '@/modules/auth/composables'

useSessionSync()
usePushRegistration()
</script>

<template>
  <RouterView />
  <AppToast />
  <AppConfirmDialog />
</template>
