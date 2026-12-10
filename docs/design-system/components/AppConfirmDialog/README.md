# AppConfirmDialog

Confirmación global (montada una vez en App.vue). Se usa con useConfirmDialog().confirm({...}).

**Archivo:** `starter/src/components/ui/overlays/AppConfirmDialog.vue` · **Grupo:** Overlays

## Uso

```vue
const { confirm } = useConfirmDialog();
confirm({ title: '¿Marcar como incobrable?', acceptLabel: 'Marcar incobrable', danger: true, accept: writeOff });
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppConfirmDialog } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/overlays/AppConfirmDialog.vue`

```vue
<script setup>
import { AppButton } from '@/components/ui/buttons';

// Confirmación global (montada una vez en App.vue). Se usa con useConfirmDialog().confirm({...}).
</script>

<template>
    <ConfirmDialog :draggable="false" :pt="{ root: { class: '!w-[min(28rem,calc(100vw-2rem))]' }, mask: { class: '!bg-overlay' } }">
        <template #container="{ message, acceptCallback, rejectCallback }">
            <div class="flex flex-col gap-4 p-7">
                <span
                    :class="[
                        'grid size-12 place-items-center rounded-full',
                        message.acceptProps?.severity === 'danger' ? 'bg-danger-soft text-danger' : 'bg-muted text-foreground',
                    ]"
                >
                    <span class="icon-[solar--question-circle-linear] size-6" aria-hidden="true" />
                </span>
                <div>
                    <h2 class="text-heading-md">{{ message.header }}</h2>
                    <p v-if="message.message" class="mt-1 text-body-sm text-muted-foreground">{{ message.message }}</p>
                </div>
                <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <AppButton variant="secondary" :label="message.rejectProps?.label ?? 'Cancelar'" @click="rejectCallback" />
                    <AppButton
                        :variant="message.acceptProps?.severity === 'danger' ? 'danger' : 'primary'"
                        :label="message.acceptProps?.label ?? 'Confirmar'"
                        @click="acceptCallback"
                    />
                </div>
            </div>
        </template>
    </ConfirmDialog>
</template>
```
