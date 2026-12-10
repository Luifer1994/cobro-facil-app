# AppLayout



**Archivo:** `starter/src/layout/AppLayout.vue` · **Grupo:** Layouts

## Uso

```vue
<!-- router: component: () => import('@/layout/AppLayout.vue') · topbar + contenido + dock del cobrador -->
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppLayout } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/AppLayout.vue`

```vue
<script setup>
import { appNavigation } from '@/config';
import AppSideNav from '@/layout/AppSideNav.vue';
import AppBottomDock from '@/layout/AppBottomDock.vue';
import AppTopbar from '@/layout/AppTopbar.vue';
import { AppOfflineBanner } from '@/components/ui/feedback';
</script>

<template>
    <div class="flex min-h-dvh bg-background text-foreground">
        <AppSideNav :items="appNavigation" />
        <div class="flex min-w-0 flex-1 flex-col">
            <AppTopbar />
            <main class="flex flex-1 flex-col gap-6 px-4 pb-28 pt-2 md:px-6 lg:px-8 lg:pb-10">
                <AppOfflineBanner />
                <RouterView />
            </main>
        </div>
        <AppBottomDock v-if="!$route.meta.hideBottomNav" :items="appNavigation" />
    </div>
</template>
```
