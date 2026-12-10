# AppThemeToggle

Luna/sol. Va siempre junto al avatar (también en login).

**Archivo:** `starter/src/components/ui/navigation/AppThemeToggle.vue` · **Grupo:** Navegación

## Uso

```vue
<AppThemeToggle />
```

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppThemeToggle } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppThemeToggle.vue`

```vue
<script setup>
import { computed } from 'vue';
import { useTheme } from '@/composables';
import { AppButtonIcon } from '@/components/ui/buttons';

// Luna/sol. Va siempre junto al avatar (también en login).
const { isDark, toggle } = useTheme();
const label = computed(() => (isDark.value ? 'Usar tema claro' : 'Usar tema oscuro'));
</script>

<template>
    <AppButtonIcon :icon="isDark ? 'icon-[solar--sun-2-linear]' : 'icon-[solar--moon-linear]'" :label="label" @click="toggle" />
</template>
```
