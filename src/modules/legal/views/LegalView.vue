<script setup>
import { AppButtonIconBack, AppButtonWhatsApp } from '@/components/ui/buttons'
import { AppLogo } from '@/components/ui/display'
import { AppThemeToggle } from '@/components/ui/navigation'
import { LegalDocument } from '@/modules/legal/components'
import { useLegalDocument, useLegalLinks } from '@/modules/legal/composables'

const props = defineProps({ document: { type: String, required: true } })
const { document: content, versionNote, contact, backTo } = useLegalDocument(() => props.document)
const { links } = useLegalLinks()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-background text-foreground">
    <header class="sticky top-0 z-20 flex h-[calc(3.5rem+var(--safe-top))] items-center gap-2 bg-background/85 px-3 pt-[var(--safe-top)] backdrop-blur-md sm:px-4 md:px-6">
      <AppButtonIconBack :to="backTo" />
      <AppLogo size="sm" />
      <span class="ml-auto"><AppThemeToggle /></span>
    </header>
    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-7 px-4 pb-[calc(2rem+var(--safe-bottom))] pt-3 md:px-6">
      <nav class="flex flex-wrap gap-2" aria-label="Documentos legales">
        <RouterLink
          v-for="link in links"
          :key="link.key"
          :to="link.to"
          replace
          :aria-current="link.active ? 'page' : undefined"
          :class="['rounded-full px-3.5 py-2 text-caption font-bold', link.active ? 'bg-foreground text-background' : 'bg-card text-foreground']"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
      <LegalDocument :document="content" :version-note="versionNote" />
      <AppButtonWhatsApp :phone="contact.phone" :country="contact.country" :message="contact.message" label="Preguntar por WhatsApp" variant="soft" class="self-start" />
    </main>
  </div>
</template>
