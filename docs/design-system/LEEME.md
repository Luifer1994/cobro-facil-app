# Cobro Fácil · Sistema de diseño

Marca, tokens, 172 componentes `App*`, reglas del negocio, prototipo navegable y splash de Cobro Fácil, la app de cobro diario multitenant. Misma base y mismas reglas que Blyfast, Vive Plato y Voy Pa Esa.

El paquete original traía además `starter/` (proyecto Vue) y `landing/` (Astro). Aquí no están: el código del starter ya vive en `src/` de esta app, y la landing irá en su propio repo. Donde un README o `index.html` dice `starter/src/…`, el archivo es `src/…` de la app (los layouts están en `src/layout/nav` y `src/layout/shells`).

## Cómo verlo

- **`index.html`**: la documentación navegable: marca, color, tipografía, 172 componentes con vista previa, código y API, reglas de cuotas, simulador y las 39 pantallas. Botones Claro / Oscuro.
- **`preview/pantallas.html`**: el prototipo con las 39 pantallas en Celular, Tablet y PC, claro y oscuro.
- **`components/<App*>/preview.html`**: cada componente solo, en claro y oscuro.

## Estructura

```text
cobrofacil-design-system/
├── index.html            documentación navegable (un solo archivo)
├── LEEME.md
├── brand/                isotipo, logos, íconos de app (iOS, Android, PWA), favicon, manifest
│   └── splash/           iOS (LaunchScreen + assets), Android (SplashScreen API, animado en v31), Capacitor, SVG y PNG
├── tokens/               tokens.json · tokens.css · main.css (Tailwind 4) · cobrofacil-preset.js (PrimeVue) · prototipo.css
├── components/           172 carpetas <App*>/ con README.md (uso, API, reglas, código) + preview.html (claro y oscuro)
├── docs/                 01 arquitectura · 02 colores · 03 Tailwind · 04 PrimeVue · 05 layouts y responsive · 06 TanStack Query
│                         07 HTTP, repositorios y Zod · 08 claro/oscuro · 09 isologo y login · 10 tipografía y cifras
│                         11 contexto · 12 reglas de cuotas · 13 liquidación y caja · 14 sin conexión · 15 mapa y rutas
│                         16 multitenant y roles · 17 landing Astro y SEO · 18 splash screen
└── preview/              pantallas.html (prototipo navegable)
```

## En la app

- `src/lib/loan`: cuotas, días sin cobro, festivos de Colombia, estado (al día / atrasado / en mora) y reparto de pagos.
- `src/offline/`: cola en IndexedDB con `Idempotency-Key`; el cobrador trabaja sin señal.
- `src/components/map/`: `AppMap` (MapLibre + OpenStreetMap), `MapPreview` (misma API, sin red) y `AppLocationPicker` (pin arrastrable).
- `/design-system`: catálogo vivo de los componentes (solo en desarrollo).

Las 39 pantallas del prototipo se pasan a módulos de `src/modules` a medida que exista su API.

## Reglas que cumplen todos los componentes

- Todo lo de UI es `App*` en `components/ui` y envuelve a PrimeVue; las vistas nunca usan PrimeVue directo.
- `AppButton` es el único botón base: variantes en `buttonVariants.js`, presets (Guardar, Cobrar, No pagó, Renovar…) en `buttonPresets.js`; `AppButtonIcon` y todos los discos pasan por él.
- Íconos por significado en `icons.js`; vacíos y avisos en `feedbackPresets.js`; estados del crédito en `loanStatus.js`.
- Imports con alias `@` e `index.js` por carpeta. Repositorios = único uso de `http`; un composable por acción con fábrica de keys.
- Solo tokens de color, sin sombras en botones ni tarjetas, pesos sin decimales, estados con palabra.

## Componentes

### Fundamentos

- `AppIcon` · Ícono por NOMBRE semántico (<AppIcon name="save" />) o por clase Solar directa (icon="icon-[solar--…]"). Decorativo por defecto (aria-hidden); con `label` se an

### Acciones

- `AppActionPill` · Acción principal dentro de una hoja ("Cobrar a Deimer · 180 m" en la hoja de Mi ruta): píldora `muted` con disco esmeralda a la izquierda, texto y chevrons que 
- `AppButton` · BASE de todos los botones (sobre PrimeVue Button). Color y tamaño salen de buttonVariants.js. AppButtonIcon = AppButton con `icon-only`; los semánticos (AppButt
- `AppButtonAdd` · "Agregar": preset `add` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonApprove` · "Aprobar": preset `approve` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonBack` · "Volver" con texto: a la ruta `to` (nombre) o atrás en el historial.
- `AppButtonCall` · Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
- `AppButtonCancel` · "Cancelar": preset `cancel` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonClose` · "Cerrar": preset `close` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonCloseDay` · "Cerrar mi día": preset `closeDay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonCollect` · "Cobrar": preset `collect` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonConfirm` · "Confirmar": preset `confirm` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonDelete` · "Eliminar": preset `delete` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonDownload` · "Descargar": preset `download` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonEdit` · "Editar": preset `edit` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonFilter` · "Filtros": preset `filter` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonGroup` · Botones de un formulario: apilados a lo ancho en celular, alineados a la derecha desde sm.
- `AppButtonHold` · Botón que solo se activa si se mantiene presionado `duration` ms (anular un pago o marcar incobrable: evita activarlo al guardar el celular en el bolsillo). Ani
- `AppButtonIcon` · Disco de ícono = AppButton con `icon-only`. Hereda colores y tamaños de buttonVariants.js. `label` es obligatorio: nombre accesible y tooltip. `dot` marca noved
- `AppButtonIconAdd` · Disco "add": preset `add` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconBack` · Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.
- `AppButtonIconCall` · Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
- `AppButtonIconCamera` · Disco "camera": preset `camera` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconCancel` · Disco "cancel": preset `cancel` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconClose` · Disco "close": preset `close` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconCopy` · Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).
- `AppButtonIconDelete` · Disco "delete": preset `delete` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconEdit` · Disco "edit": preset `edit` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconFilter` · Disco "filter": preset `filter` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconInfo` · Disco "info": preset `info` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconLocate` · Disco "locate": preset `locate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconMenu` · Disco "menu": preset `menu` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconMore` · Disco "more": preset `more` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconNavigate` · Disco "navigate": preset `navigate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconNotifications` · Disco "notifications": preset `notifications` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconPresets` · 27 discos de ícono ya decididos (AppButtonIconClose, AppButtonIconQr…). Cada uno es AppButtonIcon (→ AppButton) + su preset.
- `AppButtonIconPrint` · Disco "Imprimir recibo": preset `print` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconQr` · Disco "Mostrar QR de pago": preset `qr` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconRefresh` · Disco "refresh": preset `refresh` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconRoute` · Disco "Ver ruta en el mapa": preset `route` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconSave` · Disco "save": preset `save` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconSearch` · Disco "search": preset `search` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconSend` · Disco "send": preset `send` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconSettings` · Disco "settings": preset `settings` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconShare` · Disco "share": preset `share` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconSwap` · Disco "swap": preset `swap` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- `AppButtonIconWhatsApp` · Abre WhatsApp con el número (+57) y un mensaje opcional.
- `AppButtonLocation` · "Usar mi ubicación": preset `location` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonLogout` · "Cerrar sesión": preset `logout` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonNewLoan` · "Nuevo crédito": preset `newLoan` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonNext` · "Continuar": preset `next` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonNoPay` · "No pagó": preset `noPay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonPresets` · 29 botones con texto ya decidido. Cada uno es AppButton + su preset: texto, ícono y variante en un solo lugar.
- `AppButtonPrint` · "Imprimir": preset `print` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonReject` · "Rechazar": preset `reject` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonRenew` · "Renovar": preset `renew` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonRetry` · "Reintentar": preset `retry` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonSave` · "Guardar": preset `save` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonSearch` · "Buscar": preset `search` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonSend` · "Enviar": preset `send` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonShare` · "Compartir": preset `share` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonShowQr` · "Mostrar QR": preset `showQr` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonUpload` · "Subir foto": preset `upload` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- `AppButtonWhatsApp` · Abre WhatsApp con el número (+57) y un mensaje opcional.

### Formularios

- `AppAutocomplete` · Búsqueda de direcciones (dirección del cliente al crear el crédito, punto de partida de la ruta). El consumidor llena `suggestions` en @complete (p. ej. con un 
- `AppCheckbox` · 
- `AppCheckboxGroup` · Varias casillas sobre un arreglo (rutas de un usuario, frecuencias permitidas, permisos).
- `AppChip` · Pill seleccionable o de acción rápida (lugares guardados, etiquetas de calificación).
- `AppDatePicker` · Fecha (y hora con `time-only` o `show-time`) sobre PrimeVue DatePicker, en español (locale en main.js). Mismo aspecto que AppInput: píldora de 56px y el ícono e
- `AppField` · Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).
- `AppForm` · Formulario base: conecta el esquema Zod con zodResolver y expone el estado por campo en el slot: <AppForm v-slot="{ form }">. Emite `submit` con { valid, values
- `AppInput` · Input "todo en uno" sobre PrimeVue: text/email/tel/search → InputText · password → Password · textarea → Textarea. 56px, píldora sobre `field`. `icon` va en un 
- `AppInputDocument` · Número de documento. Cédula (CC): número con puntos en vivo (1.083.456.789), sin decimales. CE, pasaporte o PPT: texto en mayúsculas.
- `AppInputEmail` · Correo: teclado de correo, autocompletado y minúsculas.
- `AppInputMoney` · Pesos colombianos: "$ 12.500" mientras escribe, sin decimales (en Colombia no se usan). v-model guarda el número entero (12500).
- `AppInputNumber` · BASE de los campos numéricos (sobre PrimeVue InputNumber), formato es-CO en vivo: miles con punto (1.250.000) y SIN decimales por defecto. AppInputMoney y AppIn
- `AppInputOtp` · Código de verificación (OTP). 6 casillas numéricas grandes, una por dígito.
- `AppInputPassword` · Contraseña con ojo (Password de PrimeVue) y, con `strength`, una barra de 3 niveles con palabra.
- `AppInputQuantity` · Cantidad con − y + (pasajeros, bultos). Discos de AppButtonIcon; el valor en cifras tabulares.
- `AppInputSearch` · Búsqueda: lupa en disco y botón para limpiar cuando hay texto.
- `AppInputTel` · Celular colombiano: prefijo +57 fijo y formato en vivo "300 456 7890". v-model guarda solo los 10 dígitos ("3004567890").
- `AppOptionCard` · Tarjeta-opción de un grupo de radio, (tipo de crédito, rol del usuario, medio de pago): título, descripción, dato con ícono (`meta`) y abajo un disco con ícono 
- `AppPhotoUpload` · Casilla para una foto (cliente, cédula, casa, negocio o evidencia del pago) con vista previa. v-model = File | null.
- `AppRadioGroup` · Grupo de radio en lista (motivo de cancelación, tipo de documento). Para opciones con ícono y datos usa AppOptionCard; para 2-3 opciones cortas, AppSelectButton
- `AppSelect` · size="md": select de formulario (44px, borde). size="sm": compacto (36px, fondo suave) para filtros.
- `AppSelectButton` · Segmentado en pill sobre SelectButton. Opciones: { label, value, icon? }. Segmentado: pista `muted` y el elegido en `card` (Hoy / Semana / Mes, Nuevo / Ya exist
- `AppSlider` · Rango (radio de búsqueda, km) sobre PrimeVue Slider, con el valor visible al lado.
- `AppSwitch` · Prende o apaga al instante (ajustes). Para formularios que se envían, AppCheckbox.
- `AppTextarea` · Texto largo (nota del no pago, nota de la liquidación, dirección detallada) con contador.
- `AppTimePicker` · Hora (horario de ruta, recordatorios): AppDatePicker en modo solo hora, formato 12 h.

### Datos

- `AppAddress` · Dirección con su marcador. kind: origin (punto) | destination (pin) | pickup | home | work.
- `AppAvatar` · Avatar con foto o iniciales. tone: accent (esmeralda suave) | muted. size: xs 28 · sm 36 · md 48 · lg 56 · xl 96
- `AppBadge` · Estado en pill. Nunca color solo: lleva palabra y punto o ícono. tone: neutral | success | warning | danger | info | accent | primary
- `AppBarChart` · Barras redondeadas: la mayor es primary (barra activa), el resto chart-idle. Valores sobre cada barra. data: [{ label, value }]
- `AppCard` · Tarjeta del sistema: bg-card, radius-xl, sin borde; la separación la hace el color de superficie. padding: md 24px (default) · lg 28px · sm 16px. tone: card | m
- `AppCountdown` · Cuenta regresiva (reenviar código, aceptar oferta). Emite done al llegar a 0. ring: anillo de progreso alrededor de la cifra.
- `AppDateTime` · Fecha/hora con un solo formato por variante. format: time | date | long | day | relative | datetime
- `AppDistance` · Distancia y tiempo estimado: "1,8 km · 6 min". meters y seconds son opcionales entre sí.
- `AppDivider` · 
- `AppKeyValue` · Lista etiqueta → valor (condiciones del crédito, recibo, ficha del cliente). items: [{ label, value, icon?, strong? }] · slot #value-<index> para valores ricos 
- `AppListItem` · Fila de lista: ícono en disco + título + subtítulo + acción al final. Con `to` navega (RouterLink); con `clickable` es un botón con chevron.
- `AppLogo` · Logo completo: isotipo + "Cobro Fácil" (Sora 700). En prosa se escribe "Cobro Fácil", con tilde y separado. variant: color (sobre claro u oscuro, sigue los toke
- `AppMark` · Isotipo Cobro Fácil: la C de cobro que se cierra con un chulo (cuota pagada). SVG en línea para que siga los tokens sin `dark:`: auto = arco `primary` + chulo `
- `AppMoney` · Cifra en pesos sin decimales ($ 12.500). Respeta el "ojo" global (uiStore.hideAmounts). size: sm | md | lg | display · short: forma corta ($48,2 M) · sign: +/− 
- `AppNumber` · Número entero con separador de miles es-CO (12.500). unit opcional: "cuotas", "clientes", "visitas".
- `AppPageHeader` · Encabezado de página: eyebrow + título + descripción a la izquierda, acciones a la derecha.
- `AppPhone` · Teléfono legible (300 456 7890) con acciones opcionales de llamar y WhatsApp.
- `AppProgress` · Avance de un crédito, una ruta o la meta del día. Barra de 8 px; oro para metas, esmeralda para pagos.
- `AppSection` · Bloque de página con título, descripción y acción a la derecha. No es tarjeta: agrupa tarjetas.
- `AppStatCard` · Cifra de resumen: etiqueta (body-sm, muted) + valor (display) + tendencia o ícono. tone: card | primary (la cifra protagonista de la fila)
- `AppStatusDot` · Punto de estado con texto (en línea, conectado, ocupado…). pulse para "en vivo". tone: success | warning | danger | info | neutral | accent
- `AppSteps` · Progreso de pasos (registro del negocio, nuevo crédito). current empieza en 1. steps: número de pasos o arreglo de etiquetas.
- `AppTimeline` · Línea de tiempo vertical (pagos de un crédito, movimientos de caja, bitácora). items: [{ title, meta?, state: 'done' | 'current' | 'pending', icon? }]
- `AppTrendChip` · Tendencia: flecha + porcentaje + palabra. Nunca color solo.

### Cobro diario

- `AppCashCount` · Conteo de billetes y monedas colombianos. Muestra la diferencia contra lo que dice el sistema.
- `AppDonut` · Cartera por estado: anillo con el total al centro y leyenda con cifras. data: [{ label, value, count?, color }]
- `AppHeroCard` · La caja del día en bóveda esmeralda: cifra principal, meta con barra oro y desglose. Una por pantalla.
- `AppInstallments` · Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida, hoy (borde).
- `AppKeypad` · Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000).
- `AppLineChart` · Tendencia (utilidad por mes, cartera). data: [{ label, value }]. El último punto va en oro. sparkline: sin etiquetas, para indicadores pequeños.
- `AppLoanStatus` · Estado del crédito o de la cuota con palabra + punto (nunca color solo). Textos y tonos en loanStatus.js.
- `AppPayCalendar` · Cómo paga el cliente en las últimas semanas: pagó, abono parcial, no pagó, sin cobro (domingo o festivo). visits: [{ date, state: 'paid' | 'partial' | 'missed' 
- `AppPayMethod` · Medio de pago como tarjeta-opción. methods sale de la configuración del negocio (Efectivo, Nequi, Bancolombia…).
- `AppPaymentSplit` · Muestra en vivo cómo se reparte un pago: atrasadas → hoy → abono a las siguientes.
- `AppPlanCard` · Plan del negocio (SaaS, igual que Blyfast). plan: { id, name, price, features[], recommended? }
- `AppQrCard` · El QR del medio de pago que subió el negocio (imagen descargada de Nequi, Bancolombia…) con el valor a pagar.
- `AppReceipt` · Recibo de 58 mm: el mismo para WhatsApp (se exporta como imagen) y para la impresora térmica Bluetooth (ESC/POS). receipt: { business, nit, number, date, client
- `AppScore` · Puntaje del cliente según cómo paga: A (siempre a tiempo) · B · C · D (mora frecuente). Lo calcula el backend.
- `AppSettlement` · Ecuación de la liquidación: base + cobrado + recargas − préstamos − gastos = debe entregar.
- `AppSyncPill` · Estado de sincronización en la barra superior del cobrador. Toca para ver la cola.
- `AppWeekdays` · Días de cobro. v-model = días SIN cobro (0 = domingo … 6 = sábado), igual que lib/loan.js.

### Listados

- `AppDataView` · Un mismo listado en 3 vistas: table | cards | list. · Escritorio y tablet (≥ md): tabla, tarjetas o lista + paginador. · Celular (< md): NUNCA tabla; tarjetas o
- `AppInfiniteScroll` · Scroll infinito (celular): IntersectionObserver + botón "Cargar más" de respaldo.
- `AppPaginator` · Paginador en pills sobre Paginator. API simple: page (1-based), limit, total → @update:page.
- `AppSortSelect` · Orden del listado. options: [{ label, value: { field, order } }]. La primera es el default (más reciente).
- `AppTable` · Tabla sobre DataTable + Column. Solo ≥ md (en celular AppDataView pasa a tarjetas/lista). columns: [{ field, header, sortable?, align?, hideMd? }] · slots por c
- `AppViewToggle` · Vista del listado: tabla (solo ≥ md) · tarjetas · lista.

### Mapas

- `AppLocationPicker` · Ubicación de la casa al crear el crédito: toma el GPS y pone el pin; el cobrador lo arrastra al punto exacto. v-model = { lat, lng, accuracy }. En producción va
- `AppMap` · Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista. stops: [{ id, lat, lng, estado, label }] · me: {
- `MapPreview` · Mapa ilustrado con la MISMA API que AppMap (MapLibre): úsalo en maquetas, pruebas y mientras carga el mapa real. stops: [{ id, x, y, estado, label }] en coorden

### Feedback

- `AppAlert` · Aviso en línea sobre Message. tone: info | success | warning | danger | accent. Siempre con ícono.
- `AppBanner` · Aviso de ancho completo pegado arriba (sin conexión, ubicación, verificación). Base de AppOfflineBanner y de cualquier aviso de sistema. tone: info | success | 
- `AppBannerPreset` · Aviso de sistema por nombre: <AppBannerPreset name="location" />. Textos en feedbackPresets.js.
- `AppEmpty` · Estados vacíos con disco, título, explicación y acción.
- `AppEmptyPreset` · Estado vacío por nombre: <AppEmptyPreset name="trips" />. El slot es la acción.
- `AppEmptySearch` · Sin resultados para una búsqueda. Muestra el término y ofrece limpiar.
- `AppError` · 
- `AppLoading` · Estado de carga. variant: spinner | list | table | cards (esqueletos con la forma del contenido).
- `AppOfflineBanner` · Se muestra solo cuando el navegador pierde conexión. Va una vez en el layout.
- `AppSkeleton` · 
- `AppSpinner` · Indicador de actividad sobre ProgressSpinner. size: sm 24px · md 36px.
- `AppToast` · Toast global (montado una vez en App.vue). Pastilla primary con ícono por severidad. Píldora invertida (foreground sobre background) con el ícono en un disco (e

### Overlays

- `AppActionsMenu` · Menú de acciones de una fila o tarjeta (⋯). items: [{ label, icon, command, danger? }]
- `AppBottomSheet` · Hoja inferior estática (contenido del MapLayout). En móvil lleva tirador; desde lg es un panel. `deep`: hoja del color del fondo, para que la tarjeta del siguie
- `AppConfirmDialog` · Confirmación global (montada una vez en App.vue). Se usa con useConfirmDialog().confirm({...}).
- `AppDrawer` · Panel lateral sobre Drawer. En celular sale desde abajo (`mobileBottom`) o a pantalla completa.
- `AppModal` · Diálogo sobre Dialog: centrado desde 768px, hoja inferior en celular. `closable=false` para modales obligatorios (aprobar un crédito sobre el tope). tone="dange
- `AppPopover` · Contenido flotante anclado a un disparador. Slot #trigger recibe { toggle }.

### Navegación

- `AppAccordion` · Preguntas frecuentes y secciones plegables. items: [{ title, content, icon? }] · slot #item-<index> para contenido rico.
- `AppBreadcrumb` · Migas de pan para el panel de administración. items: [{ label, to? }]; el último es la página actual.
- `AppLanguageSelect` · Idioma: globo + código activo (ES ▾). Va siempre junto al tema y al avatar, también en login. Guarda la preferencia en uiStore.locale; conecta aquí vue-i18n cua
- `AppStepper` · Pasos numerados con etiqueta (asistentes largos). current empieza en 1. Para progreso compacto en barras usa AppSteps. orientation: horizontal | vertical
- `AppTabs` · Pestañas de página sobre Tabs + TabList + Tab. tabs: [{ value, label, count? }]. Los paneles los pone la vista según v-model (v-if / v-show).
- `AppThemeToggle` · Luna/sol. Va siempre junto al avatar (también en login).
- `AppUserMenu` · Avatar con menú (Menu popup). items: [{ label, icon, command }]

### Layouts

- `AdminLayout` · Panel web del dueño y el administrador: mismo armazón que AppLayout con su navegación y contadores.
- `AppBottomDock` · Dock flotante inferior (< 1024px): pill bg-card con sombra, máximo 5 ítems, respeta safe-area. El activo va en esmeralda suave.
- `AppLayout` · 
- `AppSideNav` · Navegación lateral: riel de 88px (1024–1279px) y barra completa de 264px (≥ 1280px) con el negocio y grupos. En celular y tablet vertical la reemplaza AppBottom
- `AppTopbar` · Header alineado con el contenido: a la izquierda logo (celular) o título (escritorio) y volver; a la derecha, siempre en este orden: notificaciones · idioma · t
- `AuthLayout` · Bienvenida, login y registro del negocio. Celular: arriba la bóveda esmeralda con el claim; abajo el formulario. Escritorio: la bóveda ocupa el panel izquierdo;
- `MapLayout` · Pantallas sobre el mapa (Mi ruta del cobrador, cobradores en vivo, zonas de las rutas). #map         el mapa (AppMap real o MapPreview), ocupa el fondo #top    

## Usarlo en otro proyecto

1. Copia de esta app `src/assets/styles/main.css`, `src/config/theme/`, `src/components/`, `src/lib/` y `src/offline/`.
2. Registra PrimeVue con el preset (`src/main.js`) y `unplugin-vue-components` con `PrimeVueResolver` (`vite.config.js`).
3. Sigue `docs/12-reglas-de-cuotas.md`, `docs/13-liquidacion-y-caja.md` y `docs/14-sin-conexion.md` para el backend.
