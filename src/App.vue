<script setup>
import { AppConfirmDialog, AppToast } from '@/components/ui/global'
</script>

<template>
  <RouterView />
  <AppToast />
  <AppConfirmDialog />
</template>
