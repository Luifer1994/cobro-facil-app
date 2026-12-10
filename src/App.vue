<script setup>
import { AppConfirmDialog, AppToast } from '@/components/ui/global'
import { usePushRegistration, useSessionSync } from '@/modules/auth/composables'
import { useSyncLifecycle } from '@/sync/composables'
import { useLiveTracking } from '@/modules/sync/composables'

useSyncLifecycle()
useLiveTracking()
useSessionSync()
usePushRegistration()
</script>

<template>
  <RouterView />
  <AppToast />
  <AppConfirmDialog />
</template>
