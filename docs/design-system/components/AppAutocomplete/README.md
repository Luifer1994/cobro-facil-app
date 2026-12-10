# AppAutocomplete

Búsqueda de direcciones (dirección del cliente al crear el crédito, punto de partida de la ruta). El consumidor llena `suggestions` en @complete (p. ej. con un composable que consulta OpenCage). Cada sugerencia: { label, address, lat, lng }.

**Archivo:** `starter/src/components/ui/inputs/AppAutocomplete.vue` · **Grupo:** Formularios

## Uso

```vue
<AppAutocomplete v-model="form.direccion" :suggestions="suggestions" @complete="searchAddress" />
```

## API

| Prop | Tipo | Por defecto | Nota |
|---|---|---|---|
| `suggestions` | Array | `() => []` |  |
| `icon` | String | `'icon-[solar--map-point-linear]'` |  |
| `invalid` | Boolean | `false` |  |

## Reglas

- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppAutocomplete } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/inputs/AppAutocomplete.vue`

```vue
<script setup>
// Búsqueda de direcciones (dirección del cliente al crear el crédito, punto de partida de la ruta). El consumidor llena `suggestions` en @complete
// (p. ej. con un composable que consulta OpenCage). Cada sugerencia: { label, address, lat, lng }.
defineOptions({ inheritAttrs: false });
defineProps({ suggestions: { type: Array, default: () => [] }, icon: { type: String, default: 'icon-[solar--map-point-linear]' }, invalid: Boolean });
</script>

<template>
    <div class="relative">
        <AutoComplete
            v-bind="$attrs"
            :suggestions="suggestions"
            option-label="label"
            :invalid="invalid"
            :delay="350"
            fluid
            :pt="{ pcInputText: { root: { class: '!h-14 !pl-16 !bg-field' } } }"
        >
            <template #option="{ option }">
                <div class="flex min-w-0 items-center gap-3">
                    <span class="icon-[solar--map-point-linear] size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <div class="min-w-0">
                        <b class="block truncate text-body-sm font-semibold">{{ option.label }}</b>
                        <span class="block truncate text-caption text-muted-foreground">{{ option.address }}</span>
                    </div>
                </div>
            </template>
            <template v-for="(_, name) in $slots" #[name]="slotData"><slot :name="name" v-bind="slotData ?? {}" /></template>
        </AutoComplete>
        <span class="pointer-events-none absolute left-1.5 top-1.5 grid size-11 place-items-center rounded-full bg-muted text-foreground" aria-hidden="true">
            <span :class="[icon, 'size-5']" />
        </span>
    </div>
</template>
```
