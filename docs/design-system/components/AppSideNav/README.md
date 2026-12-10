# AppSideNav

Navegación lateral: riel de 88px (1024–1279px) y barra completa de 264px (≥ 1280px) con el negocio y grupos. En celular y tablet vertical la reemplaza AppBottomDock. El activo va en esmeralda suave.

**Archivo:** `starter/src/layout/AppSideNav.vue` · **Grupo:** Layouts

## Uso

```vue
<AppSideNav :items="adminNavigation" :counts="counts" home="dashboard" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `items` | Array | `—` |  · obligatorio |
| `counts` | Object | `() => ({})` |  |
| `home` | String | `'home'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSideNav } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/AppSideNav.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useNavigation } from '@/composables';
import { AppLogo, AppMark } from '@/components/ui/display';
import { useAuthStore } from '@/modules/auth/store';

// Navegación lateral: riel de 88px (1024–1279px) y barra completa de 264px (≥ 1280px) con el negocio y grupos.
// En celular y tablet vertical la reemplaza AppBottomDock. El activo va en esmeralda suave.
const props = defineProps({ items: { type: Array, required: true }, counts: { type: Object, default: () => ({}) }, home: { type: String, default: 'home' } });
const { items: visible } = useNavigation(props.items);
const auth = useAuthStore();
const groups = computed(() => {
    const out = [];
    visible.value.forEach((item) => {
        const g = item.group ?? '';
        const last = out.at(-1);
        if (!last || last.name !== g) out.push({ name: g, items: [item] });
        else last.items.push(item);
    });
    return out;
});
</script>

<template>
    <aside class="sticky top-0 hidden h-dvh w-22 shrink-0 flex-col gap-4 overflow-y-auto bg-card px-2.5 py-5 [scrollbar-width:none] lg:flex xl:w-66 xl:px-3.5" aria-label="Navegación principal">
        <RouterLink :to="{ name: home }" aria-label="Cobro Fácil, inicio" class="flex justify-center px-1.5 xl:justify-start">
            <AppMark class="h-9 xl:hidden" /><AppLogo size="sm" class="hidden xl:inline-flex" />
        </RouterLink>
        <div v-if="auth.user?.tenant" class="hidden items-center gap-2.5 rounded-2xl bg-muted p-2.5 xl:flex">
            <span class="grid size-9 place-items-center rounded-[11px] bg-hero font-display font-extrabold text-accent">{{ auth.user.tenant.short }}</span>
            <span class="min-w-0"><b class="block truncate text-sm">{{ auth.user.tenant.name }}</b><span class="block truncate text-xs text-muted-foreground">Plan {{ auth.user.tenant.plan }} · {{ auth.user.tenant.city }}</span></span>
        </div>
        <nav class="flex flex-col gap-0.5">
            <template v-for="g in groups" :key="g.name">
                <p v-if="g.name" class="hidden px-3 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-[.08em] text-muted-foreground xl:block">{{ g.name }}</p>
                <RouterLink v-for="item in g.items" :key="item.to" v-slot="{ href, navigate, isActive }" :to="{ name: item.to }" custom>
                    <a
                        v-tooltip.right="item.label"
                        :href="href"
                        :aria-label="item.label"
                        :aria-current="isActive ? 'page' : undefined"
                        :class="['relative flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10.5px] font-semibold transition xl:h-10.5 xl:flex-row xl:gap-3 xl:px-3 xl:py-0 xl:text-sm', isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground']"
                        @click="navigate"
                    >
                        <span :class="[item.icon, 'size-5.5 shrink-0 xl:size-5']" aria-hidden="true" />
                        <span class="truncate">{{ item.label }}</span>
                        <span v-if="item.countKey && counts[item.countKey]" class="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-extrabold text-accent-foreground tabular-nums xl:static xl:ml-auto">{{ counts[item.countKey] }}</span>
                    </a>
                </RouterLink>
            </template>
        </nav>
    </aside>
</template>
```
