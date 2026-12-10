# AppButtonCloseDay

"Cerrar mi día": preset `closeDay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.

**Archivo:** `starter/src/components/ui/buttons/AppButtonCloseDay.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonCloseDay />
<AppButtonCloseDay size="lg" block :loading="isPending" />
<AppButtonCloseDay label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## Reglas

- Preset `buttonPresets.closeDay`: texto «Cerrar mi día», ícono `icons.send`, variante `primary`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonCloseDay } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonCloseDay.vue`

```vue
<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Cerrar mi día": preset `closeDay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.closeDay, ...$attrs }">
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </AppButton>
</template>
```
