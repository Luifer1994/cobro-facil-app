# AppUserMenu

Avatar con menú (Menu popup). items: [{ label, icon, command }]

**Archivo:** `starter/src/components/ui/navigation/AppUserMenu.vue` · **Grupo:** Navegación

## Uso

```vue
<AppUserMenu :name="auth.user.name" :items="menu" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `name` | String | `''` |  |
| `src` | String | `null` |  |
| `items` | Array | `() => []` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppUserMenu } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/navigation/AppUserMenu.vue`

```vue
<script setup>
import { ref } from 'vue';
import { AppAvatar } from '@/components/ui/display';

// Avatar con menú (Menu popup). items: [{ label, icon, command }]
defineProps({ name: { type: String, default: '' }, src: { type: String, default: null }, items: { type: Array, default: () => [] } });
const menu = ref(null);
</script>

<template>
    <button type="button" class="rounded-full" :aria-label="`Menú de ${name}`" aria-haspopup="true" @click="menu?.toggle($event)">
        <AppAvatar :name="name" :src="src" size="md" />
    </button>
    <Menu ref="menu" :model="items" popup :pt="{ root: { class: '!min-w-52 !rounded-lg !p-1.5 !shadow-pop' } }">
        <template #item="{ item, props: itemProps }">
            <a v-bind="itemProps.action" class="flex items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm">
                <span :class="[item.icon, 'size-5']" aria-hidden="true" />
                <span :class="item.danger && 'text-danger'">{{ item.label }}</span>
            </a>
        </template>
    </Menu>
</template>
```
