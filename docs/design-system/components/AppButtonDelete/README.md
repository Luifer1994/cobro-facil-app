# AppButtonDelete

"Eliminar": preset `delete` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.

**Archivo:** `starter/src/components/ui/buttons/AppButtonDelete.vue` · **Grupo:** Acciones

**Familia:** [AppButtonPresets](../AppButtonPresets/README.md): es AppButton + su preset, no un botón nuevo.

## Uso

```vue
<AppButtonDelete />
<AppButtonDelete size="lg" block :loading="isPending" />
<AppButtonDelete label="Otro texto" />   <!-- todo se puede sobrescribir -->
```

## Reglas

- Preset `buttonPresets.delete`: texto «Eliminar», ícono `icons.delete`, variante `danger`. Cambia ahí y cambia en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonDelete } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/AppButtonDelete.vue`

```vue
<script setup>
import AppButton from '@/components/ui/buttons/AppButton.vue';
import { buttonPresets } from '@/components/ui/buttons/buttonPresets';

// "Eliminar": preset `delete` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
defineOptions({ inheritAttrs: false });
</script>

<template>
    <AppButton v-bind="{ ...buttonPresets.delete, ...$attrs }">
        <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
    </AppButton>
</template>
```
