# Arquitectura frontend

Reglas de Cobro Fácil. Salen del esqueleto (Blyfast, con la convención de imports de Voypaesa) y del **sistema de diseño de Cobro Fácil**, que vive en [`docs/design-system`](design-system/LEEME.md). Toda pantalla nueva las cumple.

**No dependen de la buena voluntad.** El guardián de arquitectura (`scripts/architecture/`) las revisa:

- En `npm run dev`: al arrancar y cada vez que guardas. Si rompes una regla, Vite pinta el error encima de la app y en la consola.
- En `npm run build`: el build falla.
- A mano o en CI: `npm run lint:arch`.

Cada mensaje dice archivo, línea y qué hacer. Si una regla no aplica a un caso nuevo, se cambia el guardián y esta guía en el mismo commit; no se esquiva.

## 0. El sistema de diseño

`docs/design-system/` es la fuente: marca, tokens, 172 componentes con README y vista previa, 18 guías (color, tipografía, layouts, cuotas, caja, sin conexión, mapa, roles) y el prototipo de las 39 pantallas (`preview/pantallas.html`). Abre `docs/design-system/index.html` para verlo navegable. El código del starter ya vive en `src/`: donde la documentación dice `starter/src/…`, es `src/…` de esta app.

El sistema de diseño no se publica dentro de la app: es documentación. Cuando un componente cambia, se cambia en `src/components/ui`.

**Tamaños: compacto por defecto.** La app se usa sobre todo en celular. Botones y campos miden 40 px (`md`, el default); `sm` es 32 y `lg` 48, solo para una acción protagonista. Texto base de 14 px, tarjetas con 16 px de relleno (20 desde `md`) y el contenido ocupa todo el ancho, sin tope centrado. Una pantalla nueva no agranda nada a mano.

## 1. Imports: siempre `@/` y siempre por el barrel

**Toda carpeta con código tiene `index.js`, y ese `index.js` exporta todos los archivos de la carpeta.** De ahí se importa; nunca se entra al archivo.

```js
// bien
import { AppButtonSave, AppCard } from '@/components/ui'
import { useUserList } from '@/modules/users/composables'
import { money } from '@/lib/format'

// mal: ruta relativa
import { AppButton } from '../../components/ui'
// mal: entra al archivo saltándose el barrel
import AppButton from '@/components/ui/buttons/AppButton.vue'
```

El barrel solo reexporta, también con `@/`:

```js
export { default as AppButton } from '@/components/ui/buttons/AppButton.vue'
export * from '@/components/ui/buttons/buttonPresets'
```

Tres excepciones, revisadas por el guardián:

| Caso | Por qué |
|---|---|
| Un archivo importa a su **vecino de carpeta** por su ruta | Importar el barrel de tu propia carpeta crea un ciclo. El guardián lo prohíbe. |
| `router/index.js` usa `() => import('@/…/views/XView.vue')` | Carga diferida por vista. Solo vistas y shells. |
| `main.js` importa `@/App.vue` y `@/assets/styles/main.css` | Punto de entrada. |

En el arranque (`App.vue`) se importa de `@/components/ui/global` (toast y confirmación), no del barrel raíz, para no cargar todo el design system antes del login.

## 2. PrimeVue solo dentro de `src/components/ui`

Las vistas, layouts y módulos nunca usan PrimeVue: ni con `import` ni con la etiqueta en la plantilla. `unplugin-vue-components` registra PrimeVue solo para que lo usen los `App*`; el guardián rechaza cualquier `<Button>`, `<DataTable>` o `<data-table>` fuera de `src/components/ui`.

| PrimeVue | App* |
|---|---|
| Button | `AppButton` y sus presets (`AppButtonSave`, `AppButtonCollect`…), `AppButtonIcon` y sus discos |
| InputText / InputNumber / Password / InputOtp | `AppInput`, `AppInputMoney`, `AppInputNumber`, `AppInputPassword`, `AppInputOtp`… |
| Select / SelectButton / AutoComplete | `AppSelect`, `AppSelectButton`, `AppAutocomplete` |
| ToggleSwitch / Checkbox / RadioButton | `AppSwitch`, `AppCheckbox`, `AppRadioGroup`, `AppCheckboxGroup` |
| DatePicker / Slider | `AppDatePicker`, `AppTimePicker`, `AppSlider` |
| Dialog / Drawer / ConfirmDialog / Popover / Menu | `AppModal`, `AppDrawer`, `AppConfirmDialog`, `AppPopover`, `AppActionsMenu` |
| DataTable / Paginator | `AppTable`, `AppPaginator` (dentro de `AppDataView`) |
| Tabs / Timeline / ProgressBar / Tag / Avatar / Toast | `AppTabs`, `AppTimeline`, `AppProgress`, `AppBadge`, `AppAvatar`, `AppToast` |

Receta de un `App*` nuevo: `defineOptions({ inheritAttrs: false })`, `v-bind="$attrs"`, reenviar los slots y fijar estilo y tamaño con tokens. Si se repite en dos módulos, sube a `components/ui` con prefijo `App`.

Categorías de `src/components/ui`:

```
buttons/     AppButton (base única) · buttonVariants.js · buttonPresets.js · presets y discos
inputs/      todos los campos (40 px, píldora sobre `field`)
forms/       AppField (etiqueta + control + ayuda/error) · AppForm (@primevue/forms + Zod)
display/     tarjetas, cifras, estados, listas, logo e isotipo
cobro/       piezas del negocio de cobro diario · loanStatus.js
feedback/    avisos, vacíos, errores, carga · feedbackPresets.js
overlays/    modal, panel, hoja inferior, popover, menú de acciones
data/        AppDataView (tabla/tarjetas/lista), AppTable, AppPaginator, AppInfiniteScroll
navigation/  tema, menú de usuario, migas, pasos, acordeón
tabs/        AppTabs
icons/       icons.js (registro único por significado) · AppIcon
global/      AppToast, AppConfirmDialog, useNotify, useConfirmDialog (se montan una vez en App.vue)
```

`components/map/` trae `AppMap` (MapLibre), `MapPreview` (misma API, sin red) y `AppLocationPicker`.

Un texto, ícono o color de estado vive en **un** archivo: `buttonPresets.js`, `icons.js`, `feedbackPresets.js`, `loanStatus.js`. Esos catálogos son los únicos `.js` en camelCase que admite `components/ui`.

## 3. Tokens: color, tipografía y forma

- **Solo tokens.** `bg-card`, nunca `bg-white`; `text-danger`, nunca `text-red-600`. Vistas, layouts y componentes de módulo **no** pueden escribir un hex ni `dark:` (el guardián lo revisa). El tema oscuro sale solo porque cada token tiene su valor en `.dark`.
- Superficies: `background` → `card` → `muted`. Plano: sin sombras en botones ni tarjetas; solo lo que flota lleva `shadow-pop`.
- Marca: `primary` (esmeralda, la plata que entra), `accent` (oro: metas y cuota de hoy), `hero` (la bóveda). El oro no es un estado: "Atrasado" es `warning` y "En mora" es `danger`.
- Estado siempre con palabra: `AppBadge`, `AppLoanStatus`, `AppStatusDot`.
- Tipografía: Sora (`font-display`) para títulos y cifras; Plus Jakarta Sans para lo demás. Las dos van dentro del bundle (funcionan sin red en la app nativa). Escala: `text-display-*`, `text-heading-*`, `text-body`, `text-body-sm`, `text-caption`.
- Cifras: pesos sin decimales con `money()` de `@/lib/format` o `AppMoney`; siempre `tabular-nums` y `whitespace-nowrap`.
- Íconos: Solar Linear con `@iconify/tailwind4` (`icon-[solar--hand-money-linear]`). Si el ícono tiene significado, se toma de `icons.js`.
- Radios: tarjetas `rounded-xl` (20 px), campos `rounded-2xl`, botones y chips `rounded-full`.

Los tokens están en `src/assets/styles/main.css` (mismos valores que `docs/design-system/tokens`) y el tema de PrimeVue en `@/config/theme`.

## 4. Layouts y responsive

| Ancho | Navegación | Listados |
|---|---|---|
| < 1024 px | `AppBottomDock`: píldora flotante, máximo 5 ítems | Tarjetas o lista + "cargar más" |
| 1024–1279 px | `AppSideNav` en riel de 88 px | Tabla |
| ≥ 1280 px | `AppSideNav` de 264 px con el negocio y grupos | Tabla paginada |

Shells (`layout/shells`): `AppLayout` (panel), `AuthLayout` (bóveda + columna de 440 px), `MapLayout` (pantallas sobre el mapa). La navegación (`layout/nav`) es presentacional; el estado sale de `useAppShell` (`layout/composables`): ítems por permiso, grupos, negocio, usuario, título y "volver".

Cada ruta declara su shell en el router del módulo. `meta.title` va en la barra; `meta.back` cambia el logo por el disco "volver"; `meta.hideBottomNav` oculta el dock.

El menú está en `config/navigation/menu.js`: `{ label, icon, to, permission, group, requiresTenant?, centralOnly? }`. Un ítem se ve si la ruta existe y el usuario tiene el permiso. `requiresTenant` es solo para quien entró a un negocio; `centralOnly`, solo para el dueño de la plataforma (Negocios).

La app es solo en español y arranca en tema claro: no hay i18n ni selector de idioma, y el oscuro solo se activa si la persona lo elige.

## 5. Cero lógica en vistas y layouts

Una vista declara su composable y arma la pantalla con `App*`. **No importa `vue`, `vue-router`, `pinia`, TanStack Query, Axios, Zod, repositories, stores ni `@/plugins`.** El guardián lo revisa en `views/`, `layout/` y `modules/*/components/`.

Lo que parece "de pantalla" va en el composable: el paso del login, el título según crear o editar, la fila ya armada para la tabla (`roleName`, `status.tone`, `editTo`), si se ve "Nuevo" (`canCreate`), la búsqueda con espera (`search`). Los textos fijos pueden quedar en la plantilla.

Los componentes de un módulo van en `modules/<módulo>/components` **sin** el prefijo `App` (`RouteFormModal`, `PlanPicker`). El guardián rechaza un `App*` ahí.

## 6. Listados

Todo listado usa `AppDataView` con su composable `use<Entidad>List`, que suma `useListState` (`@/composables/data`):

```js
export const useUserList = () => {
  const list = useGetAllUsers()
  const state = useListState(list.filters, list.users) // layout, pagination, setPage, hasMore, loadMore, total
  const rows = computed(() => …)                         // filas listas para pintar
  return { ...list, ...state, columns, rows, … }
}
```

```vue
<AppDataView v-model:layout="layout" :items="rows" :columns="columns" :pagination="pagination"
  :loading="isLoading" :has-more="hasMore" @page-change="setPage" @load-more="loadMore">
  <template #toolbar><AppInputSearch v-model="search" /></template>
  <template #cell-status="{ data }"><AppBadge :label="data.status.label" :tone="data.status.tone" dot /></template>
</AppDataView>
```

Columnas: `{ field, header, align?, sortable?, hideMd? }`. En celular nunca hay tabla.

## 7. Formularios

`AppField` (etiqueta, ayuda, error) + el campo `App*` correcto (`AppInputEmail`, `AppInputMoney`, `AppInputTel`…). El estado, Zod y los errores del API viven en el composable con `useZodForm`; la vista usa `<form novalidate @submit.prevent="save">` y `AppButtonGroup` con `AppButtonCancel` + `AppButtonSave`. Un select vacío llega como `null`: usa `z.number()`, no `z.coerce.number()`.

`AppForm` (sobre `@primevue/forms`) está disponible para formularios que validan campos que no son de PrimeVue.

## 8. Composables, repositories y estado

- Un composable, una preocupación. Llama al repository, nunca a Axios ni a `@/lib/http`.
- Mutación: `{ create | update, isPending, errors }`. Limpia errores, invalida `userKeys.all`, muestra el mensaje y vuelve.
- Repository: funciones planas; lecturas con `dataOf`; sin `vue`, router, Pinia ni TanStack Query.
- Estado del servidor: TanStack Query. Estado del cliente: Pinia. `authStore` (sesión) en su módulo y `uiStore` en `src/store` (tema claro u oscuro, claro por defecto, y "ocultar montos"; persiste en `cf:ui`).
- Avisos: `useNotify()` y `useConfirmDialog()` desde `@/composables/feedback`.

## 9. Carpetas

```
src/
  assets/styles/main.css   tokens + Tailwind 4 + íconos Solar
  components/ui/           design system (ver §2)
  components/map/          mapa real y mapa ilustrado
  composables/             api · data (useListState) · device (ubicación) · feedback · navigation · ui (tema, breakpoints, timers)
  config/                  menú · TanStack Query · tema y locale de PrimeVue
  layout/                  composables · nav · shells
  lib/                     format (pesos, fechas) · loan (cuotas, festivos, reparto) · geo · http · native · query · storage · utils · validation
  modules/<módulo>/        composables · constants · repositories · router · store · validations · views · components
  offline/                 cola sin conexión (IndexedDB + Idempotency-Key)
  plugins/                 permisos
  router/                  router raíz y guardas
  store/                   uiStore
  views/                   NotFoundView
```

Nombres revisados por el guardián: `App{Nombre}.vue` en `components/ui` y `layout/nav`; `{Nombre}Layout.vue` en `layout/shells`; `{Entidad}{Acción}View.vue`; `use{Verbo}{Sustantivo}.js`; `{entidad}Repository.js`; `{entidad}Validation.js`; `{nombre}Store.js`.

## 10. Rutas y permisos

Cada módulo exporta su array de rutas; el router raíz los une y agrega la 404.

Sin sesión, la guarda manda a `/login?redirect=…`. Sin permiso, al inicio. El permiso de la ruta, el del menú y el del backend son el mismo string (`users-list`).

## 11. Checklist de una pantalla nueva

1. Revisa en `docs/design-system` si la pantalla o el componente ya está diseñado (pantallas en `preview/pantallas.html`).
2. Repository con la llamada HTTP, en su `index.js`.
3. Composable de la acción. La vista no calcula nada.
4. Esquema Zod si hay formulario.
5. Vista con `App*` y el composable, exportada en `views/index.js`. Solo tokens.
6. Ruta con `title`, el shell y el mismo `permission` del backend; ítem en `config/navigation/menu.js` si va al menú.
7. Si falta un control, se crea el `App*` en su categoría, con su línea en el barrel.
8. `npm run lint:arch` en verde.
