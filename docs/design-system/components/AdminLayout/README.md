# AdminLayout

Panel web del dueño y el administrador: mismo armazón que AppLayout con su navegación y contadores.

**Archivo:** `starter/src/layout/AdminLayout.vue` · **Grupo:** Layouts

## Uso

```vue
<!-- router: component: () => import('@/layout/AdminLayout.vue') · barra lateral con grupos y contadores -->
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AdminLayout } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/layout/AdminLayout.vue`

```vue
<script setup>
import { adminNavigation } from '@/config';
import AppSideNav from '@/layout/AppSideNav.vue';
import AppBottomDock from '@/layout/AppBottomDock.vue';
import AppTopbar from '@/layout/AppTopbar.vue';
import { computed } from 'vue';
import { useGetDashboardSummary } from '@/modules/dashboard/composables';

// Panel web del dueño y el administrador: mismo armazón que AppLayout con su navegación y contadores.
const { data: summary } = useGetDashboardSummary();
const counts = computed(() => ({ pendingSettlements: summary.value?.pending_settlements, pendingApprovals: summary.value?.pending_approvals }));
</script>

<template>
    <div class="flex min-h-dvh bg-background text-foreground">
        <AppSideNav :items="adminNavigation" :counts="counts" home="dashboard" />
        <div class="flex min-w-0 flex-1 flex-col">
            <AppTopbar home="dashboard" />
            <main class="flex flex-1 flex-col gap-6 px-4 pb-28 pt-2 md:px-6 lg:px-8 lg:pb-10">
                <RouterView />
            </main>
        </div>
        <AppBottomDock :items="adminNavigation" :counts="counts" />
    </div>
</template>
```
