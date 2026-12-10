# AppTopbar

Header alineado con el contenido: a la izquierda logo (celular) o título (escritorio) y volver; a la derecha, siempre en este orden: notificaciones · idioma · tema · avatar (discos de 48px). `meta.topbarMenu` (Inicio) cambia el logo por el disco de menú. Solo navega a rutas que existen (el starter no trae el módulo de perfil).

**Archivo:** `starter/src/layout/AppTopbar.vue` · **Grupo:** Layouts

## Uso

```vue
<AppTopbar home="today" />  <!-- meta.showBackButton y meta.title vienen de la ruta -->
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `home` | String | `'home'` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppTopbar } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/AppTopbar.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { AppButtonIconBack, AppButtonIconMenu, AppButtonIconNotifications } from '@/components/ui/buttons';
import { AppLogo } from '@/components/ui/display';
import { AppLanguageSelect, AppThemeToggle, AppUserMenu } from '@/components/ui/navigation';
import { useTheme } from '@/composables';
import { useAuthStore } from '@/modules/auth/store';
import { useLogout } from '@/modules/auth/composables';
import { AppSyncPill } from '@/components/ui/cobro';

// Header alineado con el contenido: a la izquierda logo (celular) o título (escritorio) y volver;
// a la derecha, siempre en este orden: notificaciones · idioma · tema · avatar (discos de 48px).
// `meta.topbarMenu` (Inicio) cambia el logo por el disco de menú.
defineProps({ home: { type: String, default: 'home' } });
const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const { toggle } = useTheme();
const { logout } = useLogout();

// Solo navega a rutas que existen (el starter no trae el módulo de perfil).
const go = (name) => router.hasRoute(name) && router.push({ name });
const menu = computed(() => [
    ...(router.hasRoute('profile') ? [{ label: 'Mi perfil', icon: 'icon-[solar--user-rounded-linear]', command: () => go('profile') }] : []),
    { label: 'Cambiar tema', icon: 'icon-[solar--moon-linear]', command: toggle },
    { label: 'Cerrar sesión', icon: 'icon-[solar--logout-2-linear]', danger: true, command: () => logout() },
]);
</script>

<template>
    <header class="sticky top-0 z-20 flex h-19 items-center gap-2.5 bg-background/85 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-md md:px-6 lg:px-8">
        <AppButtonIconBack v-if="route.meta.showBackButton" :to="route.meta.showBackButton" />
        <AppButtonIconMenu v-if="route.meta.topbarMenu && !route.meta.showBackButton" class="lg:hidden" @click="go('profile')" />
        <RouterLink v-else-if="!route.meta.showBackButton" :to="{ name: home }" class="lg:hidden"><AppLogo size="sm" /></RouterLink>
        <h1 :class="['min-w-0 flex-1 truncate text-heading-md', route.meta.showBackButton ? 'block' : 'hidden lg:block']">{{ route.meta.title }}</h1>
        <div class="ml-auto flex shrink-0 items-center gap-2">
            <AppSyncPill v-if="auth.hasPermission('collect-operate')" />
            <AppButtonIconNotifications dot />
            <AppLanguageSelect class="hidden sm:inline-flex" />
            <AppThemeToggle />
            <AppUserMenu v-if="auth.user" :name="auth.user.name" :src="auth.user.photo_url" :items="menu" />
        </div>
    </header>
</template>
```
