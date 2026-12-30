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
- Colores de dominio: el color de una ruta de cobro es `route-{emerald|gold|blue|red|purple}`. Los medios de pago no tienen colores de marca: cada negocio sube su logo. Un QR o un logo subido siempre va sobre `qr-surface` (blanco también en tema oscuro, para que se pueda escanear). Un color nuevo de dominio se agrega como token, nunca como hex en la vista.
- Estado siempre con palabra: `AppBadge`, `AppLoanStatus`, `AppStatusDot`.
- Tipografía: Sora (`font-display`) para títulos y cifras; Plus Jakarta Sans para lo demás. Las dos van dentro del bundle (funcionan sin red en la app nativa). Escala: `text-display-*`, `text-heading-*`, `text-body`, `text-body-sm`, `text-caption`.
- Cifras: pesos sin decimales con `money()` de `@/lib/format` o `AppMoney`; siempre `tabular-nums` y `whitespace-nowrap`.
- Íconos: Solar Linear con `@iconify/tailwind4` (`icon-[solar--hand-money-linear]`). Si el ícono tiene significado, se toma de `icons.js`.
- Radios: tarjetas `rounded-xl` (20 px), campos `rounded-2xl`, botones y chips `rounded-full`.

Los tokens están en `src/assets/styles/main.css` (mismos valores que `docs/design-system/tokens`) y el tema de PrimeVue en `@/config/theme`.

## 4. Layouts y responsive

| Ancho | Navegación | Listados |
|---|---|---|
| < 1024 px | `AppBottomDock`: píldora flotante con la acción principal al centro (`DOCK_ACTIONS`: "Cobrar" con `payments-create`, si no "Nuevo crédito" con `loans-create`) y "Más" con todo el menú | Tarjetas o lista con scroll infinito (de a 10, acumulando páginas) |
| 1024–1279 px | `AppSideNav` en riel de 88 px | Tabla |
| ≥ 1280 px | `AppSideNav` de 264 px con el negocio y grupos | Tabla paginada |

Shells (`layout/shells`): `AppLayout` (panel), `AuthLayout` (bóveda + columna de 440 px), `MapLayout` (pantallas sobre el mapa). La navegación (`layout/nav`) es presentacional; el estado sale de `useAppShell` (`layout/composables`): ítems por permiso, grupos, negocio, usuario, título y "volver".

Cada ruta declara su shell en el router del módulo. `meta.title` va en la barra; `meta.back` cambia el logo por el disco "volver"; `meta.hideBottomNav` oculta el dock.

El menú está en `config/navigation/menu.js`: `{ label, icon, to, permission, group, requiresTenant?, centralOnly? }`. Un ítem se ve si la ruta existe y el usuario tiene el permiso. `requiresTenant` es solo para quien entró a un negocio; `centralOnly`, solo para el panel de la plataforma (Negocios). Usuarios y Roles no llevan ninguno: existen en los dos lados y los separan los permisos.

La app es solo en español y arranca en tema claro: no hay i18n ni selector de idioma, y el oscuro solo se activa si la persona lo elige.

## 5. Cero lógica en vistas y layouts

Una vista declara su composable y arma la pantalla con `App*`. **No importa `vue`, `vue-router`, `pinia`, TanStack Query, Axios, Zod, repositories, stores ni `@/plugins`.** El guardián lo revisa en `views/`, `layout/` y `modules/*/components/`.

Lo que parece "de pantalla" va en el composable: el paso del login, el título según crear o editar, la fila ya armada para la tabla (`roleName`, `status.tone`, `editTo`), si se ve "Nuevo" (`canCreate`), la búsqueda con espera (`search`). Los textos fijos pueden quedar en la plantilla.

Los componentes de un módulo van en `modules/<módulo>/components` **sin** el prefijo `App` (`RouteFormModal`, `PlanPicker`). El guardián rechaza un `App*` ahí.

## 6. Listados

Todos los listados tienen la misma forma, en este orden:

1. **Encabezado** (`AppPageHeader`): eyebrow, título y descripción a la izquierda; la acción principal (Nuevo, Registrar…) **siempre arriba a la derecha, en la misma fila**. Se pasa como `:action="headerAction"` (`{ label, to, icon? }`, `null` sin permiso): en celular queda solo el ícono, desde `md` con texto. El conteo no va en la descripción.
2. **Búsqueda y filtros** (`#toolbar` y `#filters` de `AppDataView`): el buscador toma el ancho que haya (nunca se corta el placeholder) y los filtros son `AppSelect size="sm"` con "Todos…" como `null`. En celular bajan a una fila con scroll horizontal; en escritorio van al lado del buscador. Un filtro nuevo es una línea más en `#filters`.
3. **Sobre los datos**: el conteo (`summary`) y "Limpiar filtros" (`filtered`, `@clear-filters`) a la izquierda; orden y vista a la derecha, pegados a los datos. La vista tiene siempre dos opciones, en cualquier pantalla: **Lista** (tabla desde `md`, lista compacta en celular) y **Tarjetas**.

```js
// modules/users/composables/ui/useUserList.js
export const useUserList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ role_id: null, active: null })
  const { page, isLoading, isFetching } = useGetAllUsers(filters)    // queries/useGetAllUsers.js
  const state = useListState(filters, page)                          // layout, pagination, setPage, hasMore, loadMore, total
  return { ...state, filters, search, filtered, clearFilters, rows, columns: USER_COLUMNS, summary, headerAction, … }
}
```

```vue
<AppPageHeader eyebrow="Ajustes" title="Usuarios" description="…" :action="headerAction" />
<AppDataView v-model:layout="layout" :items="rows" :columns="columns" :pagination="pagination" :summary="summary"
  :filtered="filtered" :loading="isLoading" :has-more="hasMore" @page-change="setPage" @load-more="loadMore" @clear-filters="clearFilters">
  <template #toolbar><AppInputSearch v-model="search" placeholder="Buscar por nombre o correo" /></template>
  <template #filters><AppSelect v-model="filters.role_id" :options="roleOptions" size="sm" aria-label="Filtrar por rol" /></template>
  <template #cell-name="{ data }"><UserIdentity :name="data.name" :detail="data.email" /></template>
</AppDataView>
```

`useListFilters(extra)` es dueño de `filters` ({ page, limit, search, ...extra }), del buscador con espera y de "Limpiar filtros". Estados: `statusFilterOptions('Activos', 'Inactivos')` y "Todos…" con `withAllOption()`, de `@/lib/query`; el API recibe `active=1|0`. Filtros actuales: usuarios (rol y estado), negocios (estado), roles (solo búsqueda).

Columnas: `{ field, header, align?, sortable?, hideMd? }`. En celular nunca hay tabla. Las vistas `#card` y `#list` también se arman a mano para que muestren lo importante y la acción de editar.

## 7. Formularios

`AppField` (etiqueta, ayuda, error) + el campo `App*` correcto (`AppInputEmail`, `AppInputMoney`, `AppInputTel`…). El estado, Zod y los errores del API viven en el composable con `useZodForm`; la vista usa `<form novalidate @submit.prevent="save">` y `AppButtonGroup` con `AppButtonCancel` + `AppButtonSave`. Un select vacío llega como `null`: usa `z.number()`, no `z.coerce.number()`.

`AppForm` (sobre `@primevue/forms`) está disponible para formularios que validan campos que no son de PrimeVue.

## 8. Módulos: un archivo por acción

Cada módulo tiene la misma forma (la de Voypaesa). Nada de un archivo con todo el CRUD: **un composable por acción, con el mismo nombre del archivo**. El guardián lo revisa.

```
modules/users/
  cache/userKeys.js                 query keys: createQueryKeys('users') → all · list(filtros) · detail(id)
  repositories/userRepository.js    HTTP plano: getAllUsers · getUserById · createUser · updateUser({ id, ... })
  composables/
    queries/   useGetAllUsers · useGetUserById · useGetUsersCount        (useGet…: leen, con caché)
    mutations/ useCreateUser · useUpdateUser                             (escriben e invalidan userKeys.all)
    forms/     useUserForm                                               (Zod, errores del API, crear o editar)
    ui/        useUserList                                               (lo que pinta una vista: filas, filtros, acción)
  constants/userList.js             columnas, opciones de filtro, estados con palabra y tono
  components/list/UserIdentity.vue  piezas del módulo, sin prefijo App, agrupadas por tema
  validations/ · views/ · router/
```

Las piezas repetidas viven una sola vez en `src/composables/query`:

| Composable | Para qué |
|---|---|
| `usePagedQuery({ queryKey, queryFn, params })` | listado paginado; deja ver la página anterior mientras llega la nueva. En celular junta las páginas (scroll infinito: `useListState.loadMore` pide la siguiente) y vuelve a empezar al cambiar un filtro |
| `useDetailQuery({ queryKey, queryFn, id })` | un registro; sin id no consulta (el mismo formulario crea) |
| `useCountQuery({ queryKey, queryFn, enabled })` | total para las tarjetas del inicio |
| `useSaveMutation({ mutationFn, invalidate, redirectTo })` | crear o editar: errores por campo, aviso, invalida la caché y vuelve |

```js
// queries/useGetAllUsers.js
export const useGetAllUsers = (params) => usePagedQuery({ queryKey: userKeys.list, queryFn: getAllUsers, params })
// mutations/useCreateUser.js
export const useCreateUser = () => {
  const { mutate, isPending, errors } = useSaveMutation({ mutationFn: createUser, invalidate: userKeys.all, redirectTo: { name: 'users-list' } })
  return { create: mutate, isPending, errors }
}
```

Reglas del guardián: los composables de un módulo solo viven en `queries/`, `mutations/`, `forms/` o `ui/`; cada archivo exporta un solo composable con su nombre; las consultas se llaman `useGet…`, las mutaciones no; los formularios `use{Entidad}Form`; las keys `cache/{entidad}Keys.js`.

Lo demás:

- Un composable llama al repository, nunca a Axios ni a `@/lib/http`. Un repository no importa `vue`, router, Pinia ni TanStack Query.
- Un módulo usa a otro por su barrel (`useGetRoleOptions` de `@/modules/rolesAndPermissions/composables`).
- Estado del servidor: TanStack Query. Estado del cliente: Pinia. `authStore` (sesión) en su módulo y `uiStore` en `src/store` (tema claro u oscuro, claro por defecto, y "ocultar montos"; persiste en `cf:ui`). Cerrar sesión vacía la caché.
- Avisos: `useNotify()` y `useConfirmDialog()` desde `@/composables/feedback`.

### Créditos

- El plan en pantalla sale de `src/lib/loan` (`useLoanPlan`), con los festivos de `useGetHolidays`; el API lo recalcula igual con `LoanCalculator` y es el que manda. Si cambias el cálculo, cámbialo en los dos y regenera el fixture del API.
- Nuevo crédito: primero la cédula (`ClientDocumentLookup` + `useClientLookup`). Si no existe, se abre solo `ClientCreateModal` (de Clientes) con la cédula puesta; al guardar emite `select` y el cliente queda en el crédito, sin salir de la pantalla ni necesitar el módulo Clientes.
- Formulario del cliente reutilizable: `ClientFormFields` (presentacional, `plain` para el modal) + `useClientDataForm` (valores, fotos, `payload`, errores del API). Lo usan `useClientForm` (pantalla de Clientes) y `useClientQuickForm` (el modal). `useClientDocumentCheck` revisa con espera si la cédula escrita ya es de otro cliente: en la pantalla ofrece abrirlo, en el modal "Usar este cliente".
- `useSaveMutation` acepta `onSaved(data)` con `redirectTo: null` para quedarse y usar lo guardado (modales).
- `loans/context` trae lo que el formulario necesita de una vez: configuración, topes de la ruta, tope de quien presta y medios de pago.
- Entrega: `useLoanDelivery` arma los cargos (`LoanChargeList`, editables solo con `context.lender.can_edit_charges`) y las partes de la entrega (`LoanDeliveryFields`). La primera parte es lo que falte; `payload()` deja el cuerpo listo para el API. `useLoanPlan` descuenta saldo y cargos y da `summary.breakdown` para la "Cuenta de la entrega".
- Listas editables de un formulario (cargos, partes): `useEditableList(campo)` con `add`, `remove`, `update(index, cambios)`; el error de todo el grupo con `form.groupError('prefijo')`.
- `useSaveMutation` acepta `redirectTo` como función `(variables, data)` para ir al registro recién creado.

### Permisos por contexto

- `*-list` es tener el módulo en el menú. Lo que un flujo necesita de otro módulo se permite con el permiso del flujo: `meta.permission` acepta una lista (cualquiera sirve) y el API usa `permission:a|b`.
- Ejemplo: quien tiene `loans-create` busca y registra clientes desde el crédito aunque no vea "Clientes". Los enlaces a otro módulo (ficha del cliente) solo aparecen si tiene ese permiso.

### Cobros

- Módulo `payments`: "Cobrar hoy" (`payments-day`, la ruta del día con lo cobrado, pendientes con llamar, WhatsApp y mapa, y visitados), registrar pago (`payments-collect/:loanId`), recibo (`payments-receipt`) y listado de pagos por día (`payments-list`).
- `usePaymentForm`: el id del pago se genera con `crypto.randomUUID()` (reintentar no duplica). El reparto en pantalla es `AppPaymentSplit` con el `overpayment_mode` del negocio; el API reparte igual con `PaymentAllocator`.
- La ubicación (`useCurrentPosition`) solo informa la distancia a la casa; no bloquea el cobro.
- Si el cliente no tiene pin, el formulario de cobro ofrece "Guardar esta ubicación como la casa" (`useSaveClientLocation` de Clientes). Con el GPS impreciso (más de ± 100 m) el botón vuelve a leer el GPS. Al guardar, el contexto del cobro se actualiza en la caché y el cliente ya sale en el mapa.
- "Cobrar hoy" pinta los pendientes de a 20 con `AppInfiniteScroll` (el API manda todos para ordenar y sumar).
- Mapa dentro de la app: `payments-map` (`MapLayout` + `AppMap`) con pines numerados en el orden de cobro, el cliente elegido en la hoja (cobrar, llamar, WhatsApp) y la lista completa en escritorio. Comparte la consulta del día. Solo "Cómo llegar" abre Google Maps, para la navegación paso a paso. `AppMap` acepta `selected`, `fit` y `focus`.
- "No pagó" es un modal dentro del mismo formulario (`useNoPayForm`). El recibo se manda por WhatsApp como texto y "Siguiente cliente" abre el próximo pendiente.
- Al cobrar o anular se invalidan las consultas de pagos y del crédito. El detalle del crédito muestra el botón "Cobrar" y los pagos en su historia.
- Búsquedas sin tildes ni mayúsculas: `containsText` de `lib/utils`.

- Sincronizar: un solo botón en la barra de arriba (`AppSyncButton` + `useRefreshScreen`), en todas las pantallas del negocio y también en el mapa. Dice el estado ("Al día", "Sin señal · 3 por subir"). Al tocarlo sube la bandeja, baja lo nuevo y vuelve a pedir todas las consultas activas; sin conexión no pide nada y avisa que se trabaja con lo guardado. En celular es solo el disco, con un número de pendientes. Las vistas no llevan botón propio de refrescar. La pantalla Sincronización está en el menú del usuario.

### Sesión al día y tiempo real

- `useSessionSync` (montado una vez en `App.vue`) pide `auth/me` al abrir y volver a la app, cada 5 minutos, al recuperar la señal y cuando el API responde 403. Actualiza permisos, roles y rutas sin cerrar sesión y saca de la pantalla si ya no está permitida.
- Tiempo real con Laravel Reverb (`src/lib/realtime`, Laravel Echo). Canales privados `tenant.{negocio}` y `tenant.{negocio}.user.{usuario}`, firmados por `auth/broadcasting`. El evento `.session.changed` hace volver a pedir `auth/me`. Variables: `VITE_REVERB_APP_KEY`, `VITE_REVERB_HOST`, `VITE_REVERB_PORT`, `VITE_REVERB_SCHEME`; sin llave la app sigue con las consultas normales.
- Con la app cerrada no hay socket: los avisos llegan por notificaciones push (Firebase Cloud Messaging).

### Notificaciones push (Firebase)

- Proyecto de Firebase `cobro-facil-99ab8`, apps Android e iOS con el id `co.cobrofacil.app`. Mismo esquema que Blyfast.
- Plugin `@capacitor-firebase/messaging`; todo pasa por `src/lib/push` (el resto de la app no conoce el plugin). Solo se activa en el celular y en las plataformas de `VITE_PUSH_PLATFORMS` (`android,ios`); en la web y en builds viejas sin el plugin (Live Update) queda apagado.
- `usePushRegistration` (montado una vez en `App.vue`, en `modules/auth/composables/ui`) pide el permiso y registra el token en `POST auth/devices` al entrar a un negocio y cada vez que Firebase lo rota. Con la app abierta, un aviso refresca las consultas activas (TanStack) y en Android muestra un toast; al tocar la notificación abre `data.route` (p. ej. `/loans/{id}`).
- Al cerrar sesión, `useLogout` primero quita el token (`POST auth/devices/remove`) y lo borra en Firebase: el siguiente que entre en ese celular no recibe avisos ajenos.
- Configuración nativa: `android/app/google-services.json` y `ios/App/App/GoogleService-Info.plist` **no van en git** (igual que Blyfast); se bajan de la consola de Firebase → Configuración del proyecto → Tus apps. iOS lleva `App.entitlements` (`aps-environment`), `UIBackgroundModes: remote-notification` y el reenvío del token de APNs en `AppDelegate.swift`. Para que iOS reciba, la llave de APNs (.p8) se sube en Firebase → Cloud Messaging.
- Apple (equipo `2YRUR7HGW2`): App IDs `co.cobrofacil.app` (Push Notifications) y `co.cobrofacil.app.LiveCard` (widget / Live Activity, como Blyfast). Llaves APNs subidas en Firebase → Cloud Messaging: desarrollo "Cobro Facil Push Dev" (`JT69H967M7`, Sandbox) y producción "Cobro Facil Push" (`584397LVL4`, Production). Son de un solo entorno porque el equipo ya tiene sus dos llaves de Sandbox & Production (Voy Pa Esa y FCM). Respaldo de los `.p8` en `cobro-facil-api/storage/firebase/` (fuera de git).
- Android compila con AGP 9 (Capacitor 9), que trae Kotlin integrado y pide JDK 21 (en esta Mac: `brew install openjdk@21` y `org.gradle.java.installations.paths` en `~/.gradle/gradle.properties`). `@capawesome/capacitor-live-update` 8.x aplica Kotlin por su cuenta y rompía la build: `patches/` lo corrige y `postinstall` (patch-package) lo reaplica en cada `npm install`. Se quita cuando Capawesome publique la versión para Capacitor 9.

### Roles y liquidación

- Cuatro roles: super-admin (plataforma), Administrador (el dueño, todo), Supervisor (la operación de todas las rutas, sin administrar el negocio) y Cobrador (solo lo suyo). La app decide por permisos, nunca por rol: el inicio del negocio con `dashboard-business`; el cobrador registra clientes desde el crédito (`clients-create`) sin ver el módulo Clientes.
- Liquidación (`modules/cashSessions`, permiso `cash-settle`, solo con señal): cajas por cobrador y ruta. Base + recargas + cobrado en efectivo − créditos en efectivo − gastos = debe entregar; se cuenta el efectivo (sin billetes en la app) y si no cuadra pide nota. La siguiente caja cuenta desde la última liquidación del día.
- Gráficas: `components/ui/charts` (Chart.js por PrimeVue Chart, tema desde los tokens), como en Blyfast.

### Sin conexión (src/sync)

El cobrador trabaja igual sin señal. Plan y contrato con el API: `docs/PLAN_SIN_CONEXION.md`.

- **Manifiesto por módulo** (`modules/<m>/offline/{módulo}Offline.js`, `src/sync/registry`): cada módulo declara con `defineOfflineModule()` lo que baja al celular (`tables`, con sus índices de Dexie) y lo que se puede hacer sin señal (`commands`: el tipo, igual al de `CommandHandlers` del API, con `title`/`icon` para Sincronización, `creates` si crea con el id del celular y `field` si es trabajo de calle que prende el GPS). `src/config/offline` los registra al arrancar, como el router junta las rutas. El motor no conoce módulos: el botón Sincronizar sube la bandeja entera en orden y baja todas las tablas registradas.
  - **Módulo nuevo sin señal**: su manifiesto + una línea en `src/config/offline` + sus `commands/` y `local/` + su handler en el API (`CommandHandlers` y la tabla en `PullChangesService`). Si agrega una tabla o cambia índices, sube `SCHEMA_VERSION` (`src/sync/db/cobroDb.js`); `tests/sync/schema.test.js` avisa si se olvida.
- **Base del celular** (`src/sync/db`, Dexie): una por negocio y usuario. Las tablas de datos son la copia de lo que baja del servidor (`sync/pull`) y salen de los manifiestos; las del motor son `outbox` (la bandeja de lo que hizo el cobrador y aún no confirma el servidor), `files` (sus fotos, ya comprimidas), `positions` y `meta`.
- **Fotos sin señal** (`src/sync/files`): se achican en el celular (1200 px, WebP o JPEG) y se guardan en `files` con su comando. Suben con él (multipart) y se borran del celular cuando el servidor lo confirma; si no lo acepta, quedan en "Para revisar" hasta reintentar o descartar. El servidor las vuelve a optimizar (`Illuminate\Image`, WebP) y las guarda en R2. Al arrancar se pide almacenamiento persistente y se borran fotos huérfanas.
- **Comandos** (`modules/<m>/commands/{verbo}{Entidad}.js`): validan contra la copia local, arman el `preview` (el registro con la forma del API) y lo ponen en la bandeja con sus fotos. Sin Vue, stores ni HTTP: se prueban solos (`tests/commands`). Las mutations los llaman con `useLocalSession()`.
- **Lecturas locales** (`modules/<m>/local/{entidad}Local.js`): copia + lo pendiente proyectado encima (`src/sync/projection`). Cada registro trae `_sync`: nada (en el servidor), `pending` (Sin subir) o `review` (Para revisar); `syncBadge()` da la etiqueta.
- **Queries**: lo de la calle lee local con `useLocalQuery` (se actualiza solo). Listas que también ve la oficina: `useOfflinePagedQuery` (API con señal, celular sin ella). Detalle: `useOfflineDetailQuery` (primero el celular). Respuestas del API que se necesitan sin señal (reglas para prestar): `useCachedQuery`.
- **Motor** (`src/sync/engine`): sube la bandeja en lotes (25, en orden, con dependencias), baja cambios por cursor, reintenta con espera, un solo líder entre pestañas. Avisa `onSynced` (se refresca lo que se ve del API) y `onRejected` (aviso de lo que el servidor no aceptó).
- **Rutas**: `meta.offline: true` en las que funcionan sin señal; las demás muestran "Necesitas conexión" y el menú las atenúa. Aprobar, rechazar y anular: solo con señal.
- **Sesión**: sin señal no se cierra por un 401; más de 72 h sin contacto pide conectarse; no se sale con cosas sin subir.
- **GPS** (`src/sync/tracking`): en horario de ruta y con seguimiento en vivo, un punto cada 25 m o 2 min a la tabla `positions`; sube con la sincronización (también con la app cerrada en el celular).
- **Mapa sin señal** (`lib/map/offlineMap`, de Voy Pa Esa): todo lo que pide MapLibre pasa por una copia en IndexedDB; `useOfflineMapArea` baja la zona de la ruta con señal.
- **Guardián**: un manifiesto solo importa `@/sync/registry`; el motor (`src/sync/{db,engine,outbox,registry,…}`) no importa módulos; `local/` y `commands/` no importan Vue, stores, composables ni HTTP; una vista no importa `@/sync/{db,outbox,engine,network}` ni `local/`/`commands/`; un comando exporta una sola función con el nombre del archivo; nada de `env(safe-area-*)` en componentes (se usa `var(--safe-*)`, que mide `lib/native`).
- **Pruebas**: `npm test` (Vitest con IndexedDB en memoria): motor, uuid, reparto (fixture compartido con PHPUnit) y comandos.

## 9. Carpetas

```
src/
  assets/styles/main.css   tokens + Tailwind 4 + íconos Solar
  components/ui/           design system (ver §2)
  components/map/          mapa real y mapa ilustrado
  composables/             api · data (useListFilters, useListState) · query (usePagedQuery, useDetailQuery, useCountQuery, useSaveMutation) · device · feedback · navigation · ui
  config/                  menú · TanStack Query · tema y locale de PrimeVue · offline (módulos sin señal)
  layout/                  composables · nav · shells
  lib/                     format (pesos, fechas) · loan (cuotas, festivos, reparto) · geo · http · native · query · storage · utils · validation
  modules/<módulo>/        cache · commands · components · composables (queries · mutations · forms · ui) · constants · local · offline · repositories · router · store · validations · views
  sync/                    sin conexión: db · engine · outbox · registry (manifiestos) · projection · files · tracking
  plugins/                 permisos
  router/                  router raíz y guardas
  store/                   uiStore
  views/                   NotFoundView
```

Nombres revisados por el guardián: `App{Nombre}.vue` en `components/ui` y `layout/nav`; `{Nombre}Layout.vue` en `layout/shells`; `{Entidad}{Acción}View.vue`; `use{Verbo}{Sustantivo}.js` (`useGet…` en queries, `use…Form` en forms); `{entidad}Keys.js` en cache; `{entidad}Repository.js`; `{entidad}Validation.js`; `{nombre}Store.js`.

## 10. Rutas y permisos

Cada módulo exporta su array de rutas; el router raíz los une y agrega la 404.

Sin sesión, la guarda manda a `/login?redirect=…`. Sin permiso, al inicio. El permiso de la ruta, el del menú y el del backend son el mismo string (`users-list`).

Las pantallas que solo existen dentro de un negocio (configuración, medios de pago, rutas de cobro) llevan `meta.requiresTenant` en la ruta y `requiresTenant: true` en el menú. Sin negocio en la sesión (el super admin), la guarda manda al inicio y el menú no las muestra.

Un módulo que importa composables de otro módulo cuyo barrel también lo importa a él (rutas y usuarios) lo hace desde la subcarpeta (`@/modules/users/composables/queries`) para no crear un ciclo entre barrels.

**Ruta activa.** Como la sede de Blyfast: `authStore` guarda `routes` (vienen en la sesión) y `activeRouteId`, y `http` manda `X-Route-ID` en cada petición del negocio. `CollectionRouteSwitcher` va en la barra superior y solo aparece con más de una ruta; al cambiar pide confirmación, vacía la caché de TanStack (`resetQueries`) y vuelve al inicio. Créditos y cobros son de la ruta activa. Los clientes no: son del negocio.

**Cliente por cédula.** Para registrar un cliente o prestarle se empieza por la cédula: `useClientLookup` (busca y dice `found` o `missing`) + `ClientDocumentLookup` (campo y botón "Buscar"). Cada pantalla decide qué hacer en `onFound` y `onMissing`.

**Países.** `lib/country` tiene el país del negocio con sesión (`country()`, reactivo): moneda, indicativo, celular, documento y festivos. Lo pone `authStore` con `setCountry`; sin país es Colombia. `lib/format` (`money`, `phone`, `whatsappHref`, `documentNumber`…) ya sale en ese país: nunca escribas "$", "+57" o "cédula" fijos, usa esos formatos y `documentName()`. La plata viaja en enteros (centavos donde se usan) y se escribe con `AppInputMoney` y `AppKeypad`. `countries.json` es copia de `resources/countries.json` del API.

**Festivos.** Los oficiales los da el API (`useGetHolidays`, año actual y siguiente) y quedan registrados en `lib/loan` con `setHolidays`. Sin señal, en Colombia `festivos(año)` usa el cálculo local.

## 11. Checklist de una pantalla nueva

1. Revisa en `docs/design-system` si la pantalla o el componente ya está diseñado (pantallas en `preview/pantallas.html`).
2. Repository con la llamada HTTP y sus keys en `cache/{entidad}Keys.js`.
3. Un composable por acción: `queries/useGet…`, `mutations/use{Verbo}{Entidad}`, `forms/use{Entidad}Form`, `ui/use{Entidad}List`. La vista no calcula nada.
4. Esquema Zod si hay formulario; columnas y opciones en `constants/`.
5. Vista con `App*`, componentes del módulo y el composable, exportada en `views/index.js`. Solo tokens.
6. Ruta con `title`, el shell y el mismo `permission` del backend; ítem en `config/navigation/menu.js` si va al menú.
7. Si falta un control, se crea el `App*` en su categoría, con su línea en el barrel.
8. `npm run lint:arch` en verde.
