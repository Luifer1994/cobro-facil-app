# AppToast

Toast global (montado una vez en App.vue). Pastilla primary con ícono por severidad. Píldora invertida (foreground sobre background) con el ícono en un disco (esmeralda en éxito).

**Archivo:** `starter/src/components/ui/feedback/AppToast.vue` · **Grupo:** Feedback

## Uso

```vue
useNotify().success('Pago guardado')
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppToast } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/feedback/AppToast.vue`

```vue
<script setup>
// Toast global (montado una vez en App.vue). Pastilla primary con ícono por severidad.
const icons = {
    success: 'icon-[solar--check-circle-bold]',
    error: 'icon-[solar--danger-circle-bold]',
    warn: 'icon-[solar--danger-triangle-bold]',
    info: 'icon-[solar--info-circle-bold]',
};
// Píldora invertida (foreground sobre background) con el ícono en un disco (esmeralda en éxito).
const discs = {
    success: 'bg-primary text-primary-foreground',
    error: 'bg-destructive text-destructive-foreground',
    warn: 'bg-warning-soft text-warning',
    info: 'bg-info-soft text-info',
};
</script>

<template>
    <Toast position="top-center" :pt="{ root: { class: '!w-[min(26rem,calc(100vw-2rem))]' }, message: { class: '!border-0 !bg-transparent !shadow-none' } }">
        <template #container="{ message, closeCallback }">
            <div class="flex items-center gap-3 rounded-[28px] bg-foreground py-2.5 pl-2.5 pr-4 text-background shadow-dock" role="status">
                <span :class="['grid size-10 shrink-0 place-items-center rounded-full', discs[message.severity] ?? discs.info]">
                    <span :class="[icons[message.severity] ?? icons.info, 'size-5']" aria-hidden="true" />
                </span>
                <div class="min-w-0 flex-1">
                    <p class="text-body-sm font-semibold">{{ message.summary }}</p>
                    <p v-if="message.detail" class="text-caption opacity-80">{{ message.detail }}</p>
                </div>
                <button type="button" class="opacity-70 hover:opacity-100" aria-label="Cerrar" @click="closeCallback">
                    <span class="icon-[solar--close-circle-linear] size-5" aria-hidden="true" />
                </button>
            </div>
        </template>
    </Toast>
</template>
```
