<script setup>
// Un documento legal para leer con calma. Llega ya resuelto desde useLegalDocument.
defineProps({
  document: { type: Object, required: true },
  versionNote: { type: String, default: '' },
})
</script>

<template>
  <article class="flex flex-col gap-7">
    <header class="flex flex-col gap-2">
      <h1 class="font-display text-display-sm font-bold">{{ document.title }}</h1>
      <p v-if="versionNote" class="text-caption text-muted-foreground">{{ versionNote }}</p>
      <p class="text-body text-muted-foreground">{{ document.intro }}</p>
    </header>
    <section v-for="section in document.sections" :key="section.title" class="flex flex-col gap-2.5">
      <h2 class="text-heading-sm">{{ section.title }}</h2>
      <p v-for="paragraph in section.paragraphs" :key="paragraph" class="text-body text-muted-foreground">{{ paragraph }}</p>
      <ul v-if="section.items.length" class="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
        <li v-for="item in section.items" :key="item" class="pl-1 text-body text-muted-foreground">{{ item }}</li>
      </ul>
      <p v-if="section.footer" class="text-body text-foreground">{{ section.footer }}</p>
    </section>
  </article>
</template>
