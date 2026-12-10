# AppLanguageSelect

Idioma: globo + código activo (ES ▾). Va siempre junto al tema y al avatar, también en login. Guarda la preferencia en uiStore.locale; conecta aquí vue-i18n cuando se agreguen traducciones.

**Archivo:** `starter/src/components/ui/navigation/AppLanguageSelect.vue` · **Grupo:** Navegación

## Uso

```vue
<AppLanguageSelect />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLanguageSelect } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppLanguageSelect.vue`

```vue
<script setup>
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useUiStore } from '@/store';

// Idioma: globo + código activo (ES ▾). Va siempre junto al tema y al avatar, también en login.
// Guarda la preferencia en uiStore.locale; conecta aquí vue-i18n cuando se agreguen traducciones.
const ui = useUiStore();
const { locale } = storeToRefs(ui);
const menu = ref(null);
const languages = [
    { code: 'es', label: 'Español' },
    { code: 'en', label: 'English' },
];
const items = computed(() => languages.map((l) => ({ label: l.label, code: l.code, command: () => ui.setLocale(l.code) })));
</script>

<template>
    <button
        type="button"
        class="inline-flex h-12 items-center gap-1.5 rounded-full bg-card px-3.5 text-label uppercase"
        :aria-label="`Idioma: ${languages.find((l) => l.code === locale)?.label}`"
        aria-haspopup="true"
        @click="menu?.toggle($event)"
    >
        <span class="icon-[solar--global-linear] size-5" aria-hidden="true" />
        {{ locale }}
        <span class="icon-[solar--alt-arrow-down-linear] size-4 text-muted-foreground" aria-hidden="true" />
    </button>
    <Menu ref="menu" :model="items" popup :pt="{ root: { class: '!min-w-44 !rounded-lg !p-1.5 !shadow-pop' } }">
        <template #item="{ item, props: itemProps }">
            <a v-bind="itemProps.action" class="flex items-center justify-between gap-3 rounded-sm px-3 py-2.5 text-body-sm">
                {{ item.label }}
                <span v-if="item.code === locale" class="icon-[solar--check-read-linear] size-4" aria-hidden="true" />
            </a>
        </template>
    </Menu>
</template>
```
