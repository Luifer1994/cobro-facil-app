# AppInputPassword

Contraseña con ojo (Password de PrimeVue) y, con `strength`, una barra de 3 niveles con palabra.

**Archivo:** `starter/src/components/ui/inputs/AppInputPassword.vue` · **Grupo:** Formularios

## Uso

```vue
<AppInputPassword v-model="form.password" strength />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `strength` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppInputPassword } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppInputPassword.vue`

```vue
<script setup>
import { computed } from 'vue';
import AppInput from '@/components/ui/inputs/AppInput.vue';
import { icons } from '@/components/ui/icons';

// Contraseña con ojo (Password de PrimeVue) y, con `strength`, una barra de 3 niveles con palabra.
defineOptions({ inheritAttrs: false });
const props = defineProps({ strength: Boolean });
const model = defineModel({ type: String, default: '' });
const level = computed(() => {
    const v = model.value ?? '';
    let score = 0;
    if (v.length >= 8) score++;
    if (/\d/.test(v) && /[a-zA-Z]/.test(v)) score++;
    if (v.length >= 12 || /[^a-zA-Z0-9]/.test(v)) score++;
    return score;
});
const labels = ['Muy corta', 'Débil', 'Buena', 'Fuerte'];
const tones = ['bg-danger', 'bg-danger', 'bg-warning', 'bg-success'];
</script>

<template>
    <div class="flex flex-col gap-2">
        <AppInput v-bind="$attrs" v-model="model" type="password" :icon="icons.lock" autocomplete="current-password" />
        <div v-if="props.strength && model" class="flex items-center gap-3" aria-live="polite">
            <span class="flex flex-1 gap-1" aria-hidden="true">
                <span v-for="n in 3" :key="n" :class="['h-1.5 flex-1 rounded-full', n <= level ? tones[level] : 'bg-muted']" />
            </span>
            <span class="text-caption text-muted-foreground">{{ labels[level] }}</span>
        </div>
    </div>
</template>
```
