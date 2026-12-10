# Componentes de Cobro Fácil

172 componentes. Cada carpeta trae `README.md` (uso, API, reglas y el código del starter) y `preview.html` (claro y oscuro).

## Fundamentos

- [AppIcon](AppIcon/README.md) · Ícono por NOMBRE semántico (<AppIcon name="save" />) o por clase Solar directa (icon="icon-[solar--…]"). Decorativo por defecto (aria-hidden

## Acciones

- [AppActionPill](AppActionPill/README.md) · Acción principal dentro de una hoja ("Cobrar a Deimer · 180 m" en la hoja de Mi ruta): píldora `muted` con disco esmeralda a la izquierda, t
- [AppButton](AppButton/README.md) · BASE de todos los botones (sobre PrimeVue Button). Color y tamaño salen de buttonVariants.js. AppButtonIcon = AppButton con `icon-only`; los
- [AppButtonAdd](AppButtonAdd/README.md) · "Agregar": preset `add` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonApprove](AppButtonApprove/README.md) · "Aprobar": preset `approve` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonBack](AppButtonBack/README.md) · "Volver" con texto: a la ruta `to` (nombre) o atrás en el historial.
- [AppButtonCall](AppButtonCall/README.md) · Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
- [AppButtonCancel](AppButtonCancel/README.md) · "Cancelar": preset `cancel` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonClose](AppButtonClose/README.md) · "Cerrar": preset `close` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonCloseDay](AppButtonCloseDay/README.md) · "Cerrar mi día": preset `closeDay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonCollect](AppButtonCollect/README.md) · "Cobrar": preset `collect` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonConfirm](AppButtonConfirm/README.md) · "Confirmar": preset `confirm` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonDelete](AppButtonDelete/README.md) · "Eliminar": preset `delete` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonDownload](AppButtonDownload/README.md) · "Descargar": preset `download` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonEdit](AppButtonEdit/README.md) · "Editar": preset `edit` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonFilter](AppButtonFilter/README.md) · "Filtros": preset `filter` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonGroup](AppButtonGroup/README.md) · Botones de un formulario: apilados a lo ancho en celular, alineados a la derecha desde sm.
- [AppButtonHold](AppButtonHold/README.md) · Botón que solo se activa si se mantiene presionado `duration` ms (anular un pago o marcar incobrable: evita activarlo al guardar el celular 
- [AppButtonIcon](AppButtonIcon/README.md) · Disco de ícono = AppButton con `icon-only`. Hereda colores y tamaños de buttonVariants.js. `label` es obligatorio: nombre accesible y toolti
- [AppButtonIconAdd](AppButtonIconAdd/README.md) · Disco "add": preset `add` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconBack](AppButtonIconBack/README.md) · Disco "volver" (topbar y sobre el mapa con variant="floating"): a `to` o atrás en el historial.
- [AppButtonIconCall](AppButtonIconCall/README.md) · Llamar: enlace tel: con indicativo +57. `phone` en 10 dígitos (3004567890).
- [AppButtonIconCamera](AppButtonIconCamera/README.md) · Disco "camera": preset `camera` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconCancel](AppButtonIconCancel/README.md) · Disco "cancel": preset `cancel` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconClose](AppButtonIconClose/README.md) · Disco "close": preset `close` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconCopy](AppButtonIconCopy/README.md) · Copia `text` al portapapeles y confirma con un toast (código de referido, placa, dirección).
- [AppButtonIconDelete](AppButtonIconDelete/README.md) · Disco "delete": preset `delete` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconEdit](AppButtonIconEdit/README.md) · Disco "edit": preset `edit` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconFilter](AppButtonIconFilter/README.md) · Disco "filter": preset `filter` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconInfo](AppButtonIconInfo/README.md) · Disco "info": preset `info` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconLocate](AppButtonIconLocate/README.md) · Disco "locate": preset `locate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconMenu](AppButtonIconMenu/README.md) · Disco "menu": preset `menu` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconMore](AppButtonIconMore/README.md) · Disco "more": preset `more` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconNavigate](AppButtonIconNavigate/README.md) · Disco "navigate": preset `navigate` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconNotifications](AppButtonIconNotifications/README.md) · Disco "notifications": preset `notifications` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconPresets](AppButtonIconPresets/README.md) · 27 discos de ícono ya decididos (AppButtonIconClose, AppButtonIconQr…). Cada uno es AppButtonIcon (→ AppButton) + su preset.
- [AppButtonIconPrint](AppButtonIconPrint/README.md) · Disco "Imprimir recibo": preset `print` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconQr](AppButtonIconQr/README.md) · Disco "Mostrar QR de pago": preset `qr` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconRefresh](AppButtonIconRefresh/README.md) · Disco "refresh": preset `refresh` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconRoute](AppButtonIconRoute/README.md) · Disco "Ver ruta en el mapa": preset `route` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconSave](AppButtonIconSave/README.md) · Disco "save": preset `save` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconSearch](AppButtonIconSearch/README.md) · Disco "search": preset `search` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconSend](AppButtonIconSend/README.md) · Disco "send": preset `send` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconSettings](AppButtonIconSettings/README.md) · Disco "settings": preset `settings` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconShare](AppButtonIconShare/README.md) · Disco "share": preset `share` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconSwap](AppButtonIconSwap/README.md) · Disco "swap": preset `swap` de iconButtonPresets (ícono, etiqueta accesible y variante en un solo lugar).
- [AppButtonIconWhatsApp](AppButtonIconWhatsApp/README.md) · Abre WhatsApp con el número (+57) y un mensaje opcional.
- [AppButtonLocation](AppButtonLocation/README.md) · "Usar mi ubicación": preset `location` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonLogout](AppButtonLogout/README.md) · "Cerrar sesión": preset `logout` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonNewLoan](AppButtonNewLoan/README.md) · "Nuevo crédito": preset `newLoan` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonNext](AppButtonNext/README.md) · "Continuar": preset `next` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonNoPay](AppButtonNoPay/README.md) · "No pagó": preset `noPay` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonPresets](AppButtonPresets/README.md) · 29 botones con texto ya decidido. Cada uno es AppButton + su preset: texto, ícono y variante en un solo lugar.
- [AppButtonPrint](AppButtonPrint/README.md) · "Imprimir": preset `print` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonReject](AppButtonReject/README.md) · "Rechazar": preset `reject` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonRenew](AppButtonRenew/README.md) · "Renovar": preset `renew` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonRetry](AppButtonRetry/README.md) · "Reintentar": preset `retry` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonSave](AppButtonSave/README.md) · "Guardar": preset `save` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonSearch](AppButtonSearch/README.md) · "Buscar": preset `search` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonSend](AppButtonSend/README.md) · "Enviar": preset `send` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonShare](AppButtonShare/README.md) · "Compartir": preset `share` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonShowQr](AppButtonShowQr/README.md) · "Mostrar QR": preset `showQr` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonUpload](AppButtonUpload/README.md) · "Subir foto": preset `upload` (texto, ícono y variante viven en buttonPresets.js). Todo se puede sobrescribir.
- [AppButtonWhatsApp](AppButtonWhatsApp/README.md) · Abre WhatsApp con el número (+57) y un mensaje opcional.

## Formularios

- [AppAutocomplete](AppAutocomplete/README.md) · Búsqueda de direcciones (dirección del cliente al crear el crédito, punto de partida de la ruta). El consumidor llena `suggestions` en @comp
- [AppCheckbox](AppCheckbox/README.md) · 
- [AppCheckboxGroup](AppCheckboxGroup/README.md) · Varias casillas sobre un arreglo (rutas de un usuario, frecuencias permitidas, permisos).
- [AppChip](AppChip/README.md) · Pill seleccionable o de acción rápida (lugares guardados, etiquetas de calificación).
- [AppDatePicker](AppDatePicker/README.md) · Fecha (y hora con `time-only` o `show-time`) sobre PrimeVue DatePicker, en español (locale en main.js). Mismo aspecto que AppInput: píldora 
- [AppField](AppField/README.md) · Etiqueta + control (slot) + ayuda o error. `name` enlaza la etiqueta con el control (id = name).
- [AppForm](AppForm/README.md) · Formulario base: conecta el esquema Zod con zodResolver y expone el estado por campo en el slot: <AppForm v-slot="{ form }">. Emite `submit`
- [AppInput](AppInput/README.md) · Input "todo en uno" sobre PrimeVue: text/email/tel/search → InputText · password → Password · textarea → Textarea. 56px, píldora sobre `fiel
- [AppInputDocument](AppInputDocument/README.md) · Número de documento. Cédula (CC): número con puntos en vivo (1.083.456.789), sin decimales. CE, pasaporte o PPT: texto en mayúsculas.
- [AppInputEmail](AppInputEmail/README.md) · Correo: teclado de correo, autocompletado y minúsculas.
- [AppInputMoney](AppInputMoney/README.md) · Pesos colombianos: "$ 12.500" mientras escribe, sin decimales (en Colombia no se usan). v-model guarda el número entero (12500).
- [AppInputNumber](AppInputNumber/README.md) · BASE de los campos numéricos (sobre PrimeVue InputNumber), formato es-CO en vivo: miles con punto (1.250.000) y SIN decimales por defecto. A
- [AppInputOtp](AppInputOtp/README.md) · Código de verificación (OTP). 6 casillas numéricas grandes, una por dígito.
- [AppInputPassword](AppInputPassword/README.md) · Contraseña con ojo (Password de PrimeVue) y, con `strength`, una barra de 3 niveles con palabra.
- [AppInputQuantity](AppInputQuantity/README.md) · Cantidad con − y + (pasajeros, bultos). Discos de AppButtonIcon; el valor en cifras tabulares.
- [AppInputSearch](AppInputSearch/README.md) · Búsqueda: lupa en disco y botón para limpiar cuando hay texto.
- [AppInputTel](AppInputTel/README.md) · Celular colombiano: prefijo +57 fijo y formato en vivo "300 456 7890". v-model guarda solo los 10 dígitos ("3004567890").
- [AppOptionCard](AppOptionCard/README.md) · Tarjeta-opción de un grupo de radio, (tipo de crédito, rol del usuario, medio de pago): título, descripción, dato con ícono (`meta`) y abajo
- [AppPhotoUpload](AppPhotoUpload/README.md) · Casilla para una foto (cliente, cédula, casa, negocio o evidencia del pago) con vista previa. v-model = File | null.
- [AppRadioGroup](AppRadioGroup/README.md) · Grupo de radio en lista (motivo de cancelación, tipo de documento). Para opciones con ícono y datos usa AppOptionCard; para 2-3 opciones cor
- [AppSelect](AppSelect/README.md) · size="md": select de formulario (44px, borde). size="sm": compacto (36px, fondo suave) para filtros.
- [AppSelectButton](AppSelectButton/README.md) · Segmentado en pill sobre SelectButton. Opciones: { label, value, icon? }. Segmentado: pista `muted` y el elegido en `card` (Hoy / Semana / M
- [AppSlider](AppSlider/README.md) · Rango (radio de búsqueda, km) sobre PrimeVue Slider, con el valor visible al lado.
- [AppSwitch](AppSwitch/README.md) · Prende o apaga al instante (ajustes). Para formularios que se envían, AppCheckbox.
- [AppTextarea](AppTextarea/README.md) · Texto largo (nota del no pago, nota de la liquidación, dirección detallada) con contador.
- [AppTimePicker](AppTimePicker/README.md) · Hora (horario de ruta, recordatorios): AppDatePicker en modo solo hora, formato 12 h.

## Datos

- [AppAddress](AppAddress/README.md) · Dirección con su marcador. kind: origin (punto) | destination (pin) | pickup | home | work.
- [AppAvatar](AppAvatar/README.md) · Avatar con foto o iniciales. tone: accent (esmeralda suave) | muted. size: xs 28 · sm 36 · md 48 · lg 56 · xl 96
- [AppBadge](AppBadge/README.md) · Estado en pill. Nunca color solo: lleva palabra y punto o ícono. tone: neutral | success | warning | danger | info | accent | primary
- [AppBarChart](AppBarChart/README.md) · Barras redondeadas: la mayor es primary (barra activa), el resto chart-idle. Valores sobre cada barra. data: [{ label, value }]
- [AppCard](AppCard/README.md) · Tarjeta del sistema: bg-card, radius-xl, sin borde; la separación la hace el color de superficie. padding: md 24px (default) · lg 28px · sm 
- [AppCountdown](AppCountdown/README.md) · Cuenta regresiva (reenviar código, aceptar oferta). Emite done al llegar a 0. ring: anillo de progreso alrededor de la cifra.
- [AppDateTime](AppDateTime/README.md) · Fecha/hora con un solo formato por variante. format: time | date | long | day | relative | datetime
- [AppDistance](AppDistance/README.md) · Distancia y tiempo estimado: "1,8 km · 6 min". meters y seconds son opcionales entre sí.
- [AppDivider](AppDivider/README.md) · 
- [AppKeyValue](AppKeyValue/README.md) · Lista etiqueta → valor (condiciones del crédito, recibo, ficha del cliente). items: [{ label, value, icon?, strong? }] · slot #value-<index>
- [AppListItem](AppListItem/README.md) · Fila de lista: ícono en disco + título + subtítulo + acción al final. Con `to` navega (RouterLink); con `clickable` es un botón con chevron.
- [AppLogo](AppLogo/README.md) · Logo completo: isotipo + "Cobro Fácil" (Sora 700). En prosa se escribe "Cobro Fácil", con tilde y separado. variant: color (sobre claro u os
- [AppMark](AppMark/README.md) · Isotipo Cobro Fácil: la C de cobro que se cierra con un chulo (cuota pagada). SVG en línea para que siga los tokens sin `dark:`: auto = arco
- [AppMoney](AppMoney/README.md) · Cifra en pesos sin decimales ($ 12.500). Respeta el "ojo" global (uiStore.hideAmounts). size: sm | md | lg | display · short: forma corta ($
- [AppNumber](AppNumber/README.md) · Número entero con separador de miles es-CO (12.500). unit opcional: "cuotas", "clientes", "visitas".
- [AppPageHeader](AppPageHeader/README.md) · Encabezado de página: eyebrow + título + descripción a la izquierda, acciones a la derecha.
- [AppPhone](AppPhone/README.md) · Teléfono legible (300 456 7890) con acciones opcionales de llamar y WhatsApp.
- [AppProgress](AppProgress/README.md) · Avance de un crédito, una ruta o la meta del día. Barra de 8 px; oro para metas, esmeralda para pagos.
- [AppSection](AppSection/README.md) · Bloque de página con título, descripción y acción a la derecha. No es tarjeta: agrupa tarjetas.
- [AppStatCard](AppStatCard/README.md) · Cifra de resumen: etiqueta (body-sm, muted) + valor (display) + tendencia o ícono. tone: card | primary (la cifra protagonista de la fila)
- [AppStatusDot](AppStatusDot/README.md) · Punto de estado con texto (en línea, conectado, ocupado…). pulse para "en vivo". tone: success | warning | danger | info | neutral | accent
- [AppSteps](AppSteps/README.md) · Progreso de pasos (registro del negocio, nuevo crédito). current empieza en 1. steps: número de pasos o arreglo de etiquetas.
- [AppTimeline](AppTimeline/README.md) · Línea de tiempo vertical (pagos de un crédito, movimientos de caja, bitácora). items: [{ title, meta?, state: 'done' | 'current' | 'pending'
- [AppTrendChip](AppTrendChip/README.md) · Tendencia: flecha + porcentaje + palabra. Nunca color solo.

## Cobro diario

- [AppCashCount](AppCashCount/README.md) · Conteo de billetes y monedas colombianos. Muestra la diferencia contra lo que dice el sistema.
- [AppDonut](AppDonut/README.md) · Cartera por estado: anillo con el total al centro y leyenda con cifras. data: [{ label, value, count?, color }]
- [AppHeroCard](AppHeroCard/README.md) · La caja del día en bóveda esmeralda: cifra principal, meta con barra oro y desglose. Una por pantalla.
- [AppInstallments](AppInstallments/README.md) · Cuotas en cuadrícula: pagada, abono parcial (relleno), vencida, hoy (borde).
- [AppKeypad](AppKeypad/README.md) · Teclado grande para escribir el pago con una mano. v-model guarda el entero (50000).
- [AppLineChart](AppLineChart/README.md) · Tendencia (utilidad por mes, cartera). data: [{ label, value }]. El último punto va en oro. sparkline: sin etiquetas, para indicadores peque
- [AppLoanStatus](AppLoanStatus/README.md) · Estado del crédito o de la cuota con palabra + punto (nunca color solo). Textos y tonos en loanStatus.js.
- [AppPayCalendar](AppPayCalendar/README.md) · Cómo paga el cliente en las últimas semanas: pagó, abono parcial, no pagó, sin cobro (domingo o festivo). visits: [{ date, state: 'paid' | '
- [AppPayMethod](AppPayMethod/README.md) · Medio de pago como tarjeta-opción. methods sale de la configuración del negocio (Efectivo, Nequi, Bancolombia…).
- [AppPaymentSplit](AppPaymentSplit/README.md) · Muestra en vivo cómo se reparte un pago: atrasadas → hoy → abono a las siguientes.
- [AppPlanCard](AppPlanCard/README.md) · Plan del negocio (SaaS, igual que Blyfast). plan: { id, name, price, features[], recommended? }
- [AppQrCard](AppQrCard/README.md) · El QR del medio de pago que subió el negocio (imagen descargada de Nequi, Bancolombia…) con el valor a pagar.
- [AppReceipt](AppReceipt/README.md) · Recibo de 58 mm: el mismo para WhatsApp (se exporta como imagen) y para la impresora térmica Bluetooth (ESC/POS). receipt: { business, nit, 
- [AppScore](AppScore/README.md) · Puntaje del cliente según cómo paga: A (siempre a tiempo) · B · C · D (mora frecuente). Lo calcula el backend.
- [AppSettlement](AppSettlement/README.md) · Ecuación de la liquidación: base + cobrado + recargas − préstamos − gastos = debe entregar.
- [AppSyncPill](AppSyncPill/README.md) · Estado de sincronización en la barra superior del cobrador. Toca para ver la cola.
- [AppWeekdays](AppWeekdays/README.md) · Días de cobro. v-model = días SIN cobro (0 = domingo … 6 = sábado), igual que lib/loan.js.

## Listados

- [AppDataView](AppDataView/README.md) · Un mismo listado en 3 vistas: table | cards | list. · Escritorio y tablet (≥ md): tabla, tarjetas o lista + paginador. · Celular (< md): NUN
- [AppInfiniteScroll](AppInfiniteScroll/README.md) · Scroll infinito (celular): IntersectionObserver + botón "Cargar más" de respaldo.
- [AppPaginator](AppPaginator/README.md) · Paginador en pills sobre Paginator. API simple: page (1-based), limit, total → @update:page.
- [AppSortSelect](AppSortSelect/README.md) · Orden del listado. options: [{ label, value: { field, order } }]. La primera es el default (más reciente).
- [AppTable](AppTable/README.md) · Tabla sobre DataTable + Column. Solo ≥ md (en celular AppDataView pasa a tarjetas/lista). columns: [{ field, header, sortable?, align?, hide
- [AppViewToggle](AppViewToggle/README.md) · Vista del listado: tabla (solo ≥ md) · tarjetas · lista.

## Mapas

- [AppLocationPicker](AppLocationPicker/README.md) · Ubicación de la casa al crear el crédito: toma el GPS y pone el pin; el cobrador lo arrastra al punto exacto. v-model = { lat, lng, accuracy
- [AppMap](AppMap/README.md) · Mapa real (MapLibre GL + OpenStreetMap). MISMA API que MapPreview para cambiar uno por otro sin tocar la vista. stops: [{ id, lat, lng, esta
- [MapPreview](MapPreview/README.md) · Mapa ilustrado con la MISMA API que AppMap (MapLibre): úsalo en maquetas, pruebas y mientras carga el mapa real. stops: [{ id, x, y, estado,

## Feedback

- [AppAlert](AppAlert/README.md) · Aviso en línea sobre Message. tone: info | success | warning | danger | accent. Siempre con ícono.
- [AppBanner](AppBanner/README.md) · Aviso de ancho completo pegado arriba (sin conexión, ubicación, verificación). Base de AppOfflineBanner y de cualquier aviso de sistema. ton
- [AppBannerPreset](AppBannerPreset/README.md) · Aviso de sistema por nombre: <AppBannerPreset name="location" />. Textos en feedbackPresets.js.
- [AppEmpty](AppEmpty/README.md) · Estados vacíos con disco, título, explicación y acción.
- [AppEmptyPreset](AppEmptyPreset/README.md) · Estado vacío por nombre: <AppEmptyPreset name="trips" />. El slot es la acción.
- [AppEmptySearch](AppEmptySearch/README.md) · Sin resultados para una búsqueda. Muestra el término y ofrece limpiar.
- [AppError](AppError/README.md) · 
- [AppLoading](AppLoading/README.md) · Estado de carga. variant: spinner | list | table | cards (esqueletos con la forma del contenido).
- [AppOfflineBanner](AppOfflineBanner/README.md) · Se muestra solo cuando el navegador pierde conexión. Va una vez en el layout.
- [AppSkeleton](AppSkeleton/README.md) · 
- [AppSpinner](AppSpinner/README.md) · Indicador de actividad sobre ProgressSpinner. size: sm 24px · md 36px.
- [AppToast](AppToast/README.md) · Toast global (montado una vez en App.vue). Pastilla primary con ícono por severidad. Píldora invertida (foreground sobre background) con el 

## Overlays

- [AppActionsMenu](AppActionsMenu/README.md) · Menú de acciones de una fila o tarjeta (⋯). items: [{ label, icon, command, danger? }]
- [AppBottomSheet](AppBottomSheet/README.md) · Hoja inferior estática (contenido del MapLayout). En móvil lleva tirador; desde lg es un panel. `deep`: hoja del color del fondo, para que l
- [AppConfirmDialog](AppConfirmDialog/README.md) · Confirmación global (montada una vez en App.vue). Se usa con useConfirmDialog().confirm({...}).
- [AppDrawer](AppDrawer/README.md) · Panel lateral sobre Drawer. En celular sale desde abajo (`mobileBottom`) o a pantalla completa.
- [AppModal](AppModal/README.md) · Diálogo sobre Dialog: centrado desde 768px, hoja inferior en celular. `closable=false` para modales obligatorios (aprobar un crédito sobre e
- [AppPopover](AppPopover/README.md) · Contenido flotante anclado a un disparador. Slot #trigger recibe { toggle }.

## Navegación

- [AppAccordion](AppAccordion/README.md) · Preguntas frecuentes y secciones plegables. items: [{ title, content, icon? }] · slot #item-<index> para contenido rico.
- [AppBreadcrumb](AppBreadcrumb/README.md) · Migas de pan para el panel de administración. items: [{ label, to? }]; el último es la página actual.
- [AppLanguageSelect](AppLanguageSelect/README.md) · Idioma: globo + código activo (ES ▾). Va siempre junto al tema y al avatar, también en login. Guarda la preferencia en uiStore.locale; conec
- [AppStepper](AppStepper/README.md) · Pasos numerados con etiqueta (asistentes largos). current empieza en 1. Para progreso compacto en barras usa AppSteps. orientation: horizont
- [AppTabs](AppTabs/README.md) · Pestañas de página sobre Tabs + TabList + Tab. tabs: [{ value, label, count? }]. Los paneles los pone la vista según v-model (v-if / v-show)
- [AppThemeToggle](AppThemeToggle/README.md) · Luna/sol. Va siempre junto al avatar (también en login).
- [AppUserMenu](AppUserMenu/README.md) · Avatar con menú (Menu popup). items: [{ label, icon, command }]

## Layouts

- [AdminLayout](AdminLayout/README.md) · Panel web del dueño y el administrador: mismo armazón que AppLayout con su navegación y contadores.
- [AppBottomDock](AppBottomDock/README.md) · Dock flotante inferior (< 1024px): pill bg-card con sombra, máximo 5 ítems, respeta safe-area. El activo va en esmeralda suave.
- [AppLayout](AppLayout/README.md) · 
- [AppSideNav](AppSideNav/README.md) · Navegación lateral: riel de 88px (1024–1279px) y barra completa de 264px (≥ 1280px) con el negocio y grupos. En celular y tablet vertical la
- [AppTopbar](AppTopbar/README.md) · Header alineado con el contenido: a la izquierda logo (celular) o título (escritorio) y volver; a la derecha, siempre en este orden: notific
- [AuthLayout](AuthLayout/README.md) · Bienvenida, login y registro del negocio. Celular: arriba la bóveda esmeralda con el claim; abajo el formulario. Escritorio: la bóveda ocupa
- [MapLayout](MapLayout/README.md) · Pantallas sobre el mapa (Mi ruta del cobrador, cobradores en vivo, zonas de las rutas). #map         el mapa (AppMap real o MapPreview), ocu
