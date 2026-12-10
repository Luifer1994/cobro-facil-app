# AppSyncPill

Estado de sincronización en la barra superior del cobrador. Toca para ver la cola.

**Archivo:** `starter/src/components/ui/cobro/AppSyncPill.vue` · **Grupo:** Cobro diario

## Uso

```vue
<AppSyncPill />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppSyncPill } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/cobro/AppSyncPill.vue`

```vue
<script setup>
import { useSyncQueue } from '@/offline';

// Estado de sincronización en la barra superior del cobrador. Toca para ver la cola.
const { label, isOffline, pending } = useSyncQueue();
</script>

<template>
    <RouterLink :to="{ name: 'sync' }" :class="['inline-flex h-8.5 items-center gap-2 rounded-full px-3 text-xs font-bold whitespace-nowrap', isOffline || pending ? 'bg-warning-soft text-warning' : 'bg-primary-soft text-primary-soft-foreground']">
        <span :class="['size-2 rounded-full', isOffline || pending ? 'bg-warning' : 'bg-primary']" />{{ label }}
    </RouterLink>
</template>
```
