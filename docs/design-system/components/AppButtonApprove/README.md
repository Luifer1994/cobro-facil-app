# AppButtonApprove

"Aprobar": preset `approve` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.

**Archivo:** `starter/src/components/ui/buttons/AppButtonApprove.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonApprove />
<AppButtonApprove size="lg" block :loading="isPending" />
<AppButtonApprove label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## Reglas

- Preset `buttonPresets.approve`: texto «Aprobar», ícono `icons.confirm`, variante `primary`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonApprove } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonApprove.vue`

```vue
<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Aprobar": preset `approve` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.approve, ...$attrs }">
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </AppButton>
</template>
```
