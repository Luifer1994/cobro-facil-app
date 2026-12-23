# Plan: Cobro Fácil sin conexión (local-first)

Para: quien construye la app y el API de Cobro Fácil.
Objetivo: el cobrador trabaja igual con buena señal, con señal lenta o sin señal: cobra, registra "no pagó", crea clientes y créditos, renueva, registra gastos, ve su ruta en el mapa con GPS y su caja del día. Todo sube solo al volver la conexión, sin duplicar y sin perder nada.

---

## 0. Estado (10 de diciembre de 2026)

| Fase | Estado |
|---|---|
| 0. Cimientos | Hecho: `src/sync` (Dexie, red con señal débil y simulación, bandeja, motor con reintentos y un solo líder), pantalla Sincronización, Vitest. API: `Syncable`, `sync/ping`, `pull`, `push`. |
| 1. Cobrar sin señal | Hecho: ruta del día, cobrar, no pagó con notas rápidas, recibo y pagos desde el celular; reparto con fixture compartido; hora real del celular. |
| 2. Clientes y créditos | Hecho: registrar y editar clientes (con fotos), prestar y renovar con las reglas del servidor, listas y detalle sin señal. |
| 3. Gastos y liquidación | Hecho: módulo de gastos (API y app) con tope diario y foto. Liquidación por cajas: el administrador abre la caja de cada cobrador con su base, la recarga, la liquida contando el efectivo y abre la siguiente (varias al día). El cobrador ve su base sin señal. |
| 4. Mapa y GPS | Hecho: mapa sin señal (zona de la ruta guardada), Mi ruta con orden por cercanía, tramo por las calles y aviso al llegar; rastro GPS también con la app cerrada; Cobradores en vivo por Reverb. |
| 5. Endurecer | Hecho: Para revisar (reintentar/descartar), gracia de 72 h, cierre de sesión protegido, aviso de rechazos, pruebas de comandos. Pendiente: métricas de sincronización y prueba de estrés con 500 comandos. |

Cómo se probó: pruebas de Vitest (33) y PHPUnit (41) más recorridos en Chrome sin cabeza contra el API local, cortando la red: cobrar y "no pagó" sin señal, crear cliente → crédito → pago sin señal y verlos llegar en orden al servidor, gasto con tope, GPS sin señal que sube al volver, mapa sin señal y mapa en vivo moviéndose por Reverb.

## 1. Dónde estábamos antes

| Pieza | Estado |
|---|---|
| Lecturas | TanStack Query contra el API; nada queda guardado en el celular (`gcTime` 30 min en memoria). Sin señal, la app no muestra nada. |
| Escrituras | `useSaveMutation` → HTTP directo. Sin señal, falla. |
| `src/offline/syncQueue.js` | Cola de arranque del starter (IndexedDB + `Idempotency-Key`). **Nadie la usa.** Sin dependencias entre acciones, sin estado local optimista, sin bajada de datos. |
| Idempotencia en el API | Solo pagos aceptan `id` del celular (si ya existe, lo devuelve). Créditos, clientes y "no pagó" no. No hay middleware de `Idempotency-Key`. |
| Hora real | El API pone `recorded_at = now()`. Un pago hecho sin señal a las 9:00 y subido a las 15:00 quedaría a las 15:00. |
| Cálculos | `LoanCalculator` ya es idéntico en JS y PHP (fixture compartido). `PaymentAllocator` solo existe en PHP. |
| Códigos | `CR-0001` sale de una secuencia de Postgres: el celular no puede inventarlo. |
| Mapa | MapLibre en línea. Voy Pa Esa ya resolvió los tiles sin conexión (`addProtocol` + IndexedDB): se reutiliza. |
| GPS | `navigator.geolocation` en primer plano; no hay `@capacitor/geolocation` ni envío de posiciones. |
| Gastos | No existen ni en la app ni en el API (diseñados en `docs/design-system/docs/13-liquidacion-y-caja.md`). |
| Pruebas JS | La app no tiene runner de pruebas. |

## 2. La arquitectura: local-first con bandeja de salida y sincronización por versión

```
 Vista ─► composable (queries / mutations / forms / ui)
              │ lee                         │ escribe (comando)
              ▼                             ▼
     Base local (IndexedDB · Dexie) = copia del servidor     outbox.put(cmd + preview)
              ▲   al leer: copia + lo pendiente proyectado encima (src/sync/projection)
              ▲                                             │
              │ pull: cambios por versión                    │ push: lotes en orden, idempotentes
              │                                             ▼
        ┌─────┴───────────── Motor de sincronización (src/sync) ──────────────┐
        │ red (Capacitor Network + sondeo + timeouts) · reintentos con espera │
        │ dependencias entre comandos · un solo líder entre pestañas          │
        └─────────────────────────────────┬───────────────────────────────────┘
                                          ▼
                     API  /sync/pull   /sync/push   /sync/positions
                     (los mismos services de hoy aplican cada comando)
```

Cinco reglas que lo sostienen:

1. **La pantalla nunca espera a la red** en lo que funciona sin conexión. Lee y escribe en la base local; la red trabaja por detrás. Eso arregla también la señal lenta: no hay spinner esperando un 3G.
2. **Se envían intenciones, no estados.** "Pagó $50.000 al crédito X a las 9:12" y no "el saldo quedó en $350.000". El servidor recalcula con sus reglas (los mismos services de hoy), así casi no hay conflictos.
3. **El celular inventa los ids** (UUID v7, ordenables por tiempo) de todo lo que crea y de cada comando. Reintentar nunca duplica: el servidor reconoce el id.
4. **El servidor manda.** La copia local es solo lo que dijo el servidor; lo pendiente se proyecta encima al leer (cada registro sabe si está `Sin subir` o `Para revisar`). Al aceptar un comando, el servidor devuelve su versión y el comando sale de la bandeja en la misma transacción: nunca hay que deshacer nada. Si el servidor rechaza un comando, queda en "Para revisar" con el motivo; no se borra en silencio.
5. **Cada módulo declara si funciona sin conexión.** Los que no, muestran una pantalla clara ("Necesitas conexión para esto") en vez de cargar sin fin.

### Por qué Dexie (IndexedDB) y no SQLite

- Funciona igual en la web y dentro de Capacitor (WebView), sin plugin nativo ni dos implementaciones.
- Aguanta el volumen de una ruta (cientos de clientes, miles de créditos y pagos) con índices.
- `liveQuery` vuelve reactiva una consulta: la vista se actualiza sola cuando cambia la base, sea por el cobrador o por un pull.
- Queda detrás de una interfaz (`src/sync/db`), así se puede cambiar a SQLite (`@capacitor-community/sqlite`, con cifrado) si un día hace falta, sin tocar los módulos.

## 3. Qué funciona sin conexión

| Módulo | Sin conexión | Con conexión solamente |
|---|---|---|
| Hoy / Mi ruta (cobros del día) | Ver, ordenar por cercanía, cobrar, "no pagó", recibo | — |
| Clientes de la ruta | Ver, buscar por cédula o nombre, crear, editar datos y ubicación (foto incluida) | Clientes de otras rutas |
| Créditos de la ruta | Ver detalle y plan, crear, renovar (con plan calculado en el celular) | Aprobar, rechazar |
| Pagos | Ver los del día y de los últimos 60 días | Anular, historial más viejo |
| Gastos (nuevo) | Registrar con categoría y foto, ver los del día | Editar categorías y topes |
| Mi caja | Resumen del día calculado en el celular | Liquidación y cierre por el administrador |
| Mapa | Tiles guardados de la zona, mi posición, orden por cercanía | Rastro en vivo del dueño |
| Medios de pago, configuración, festivos | Solo lectura (copia local) | Editar |
| Usuarios, roles, rutas, negocios, reportes | — | Todo (pantalla "Necesitas conexión") |

Recomendación: aprobar, rechazar y anular **solo con conexión**, porque deciden sobre plata con el estado más fresco del servidor.

## 4. Protocolo de sincronización

### 4.1 Comando (lo que sube)

```js
{
  id: '0193…',              // UUID v7 del comando = llave de idempotencia
  type: 'payment.create',   // client.create · client.update · loan.create · loan.renew · payment.create
                            // payment.no_pay · expense.create
  entity_id: '0193…',       // id del registro que crea o toca (también lo inventa el celular)
  payload: { … },           // lo mismo que hoy recibe el endpoint
  files: ['blob:…'],        // fotos guardadas en el celular, se suben con el comando
  recorded_at: '2026-12-10T14:12:03-05:00',  // hora real de la acción
  depends_on: ['0193…'],    // p. ej. el pago espera al crédito, el crédito al cliente
  route_id, user_id, device_id,
}
```

- **Orden:** FIFO por celular. Un comando cuyo `depends_on` no ha subido, espera. Si la dependencia fue rechazada, el dependiente queda bloqueado en "Para revisar".
- **Lotes:** `POST sync/push` con hasta 25 comandos (multipart si llevan fotos). Respuesta por comando: `applied | duplicate | rejected | retry`, con los datos canónicos.
- **Idempotencia en el servidor:** tabla `sync_commands` (id, usuario, tipo, estado, resultado, recibido). Si el id ya está, devuelve el resultado guardado sin volver a aplicar.
- **Cada comando corre en su propia transacción** llamando al service que ya existe (`CreatePaymentService`, `CreateLoanService`…). Las reglas de negocio siguen en un solo lugar.
- **Hora:** el servidor acepta `recorded_at` del celular si no está en el futuro (más de 5 min) ni tiene más de 7 días; guarda además `received_at`. Los reportes del día usan `recorded_at`.

### 4.2 Pull (lo que baja)

- Cada tabla sincronizable tiene `sync_version bigint`, tomado de una secuencia global de Postgres (`sync_version_seq`) en cada insert o update (trait `Syncable` en el modelo). Los borrados van a `sync_deletions (table, id, sync_version)`.
- `GET sync/pull?cursor=N&limit=500` devuelve `{ changes: { clients: [], loans: [], payments: [], expenses: [], payment_methods: [], settings: [], holidays: [] }, deletions: [], cursor, has_more }`.
- **Alcance:** la ruta activa y los permisos del usuario (`SyncScope` en el API). Quien cobra, presta o ve créditos baja la cartera de la ruta (créditos, pagos de los últimos 60 días, gastos y los clientes con crédito ahí); quien tiene `clients-list` baja además todos los clientes del negocio (los encuentra y les presta sin señal); quien solo ve pagos o gastos, solo eso. Medios de pago, configuración, festivos y su propia caja bajan siempre. El pull manda `scope`: si cambia porque le dieron o quitaron un permiso, el celular baja su copia de nuevo (la bandeja no se toca).
- **Quién sincroniza:** quien tenga alguna pantalla que funciona sin señal (`SYNC_PERMISSIONS`). A los demás no se les baja nada.
- **Cliente registrado sin señal que ya existía:** si la cédula ya es de la misma persona (el nombre corto cabe en el largo, o es el mismo celular), el servidor lo deja con la ficha de siempre, el crédito que se le hizo queda en ella y la app lo avisa (`notice`). Si el nombre no se parece va a "Para revisar": la cédula pudo quedar mal escrita.
- **Las cuotas van dentro del crédito** (un documento por crédito), no como filas sueltas: menos registros y una sola lectura para pintar el plan.
- **Primera descarga:** cursor 0, por páginas, con progreso visible ("Preparando tu ruta… 3 de 8").
- **Cuándo:**
  - al abrir la app y al volver a ella;
  - al recuperar la señal;
  - cada 60 s si hay red y la app está al frente;
  - después de cada push;
  - cuando llega un aviso por Reverb o push (`sync.changed`) porque la oficina movió algo.

### 4.3 Red lenta o intermitente

- Estado de red con `@capacitor/network` más un sondeo liviano (`GET sync/ping`) cuando el sistema dice "en línea" pero las peticiones fallan.
- **Timeouts:** 10 s por página de pull y 20 s por lote de push. Un timeout cuenta como "sin conexión" para la sincronización, pero nunca bloquea a la persona.
- **Reintentos con espera creciente y azar:** 5 s, 15 s, 1 min… hasta 5 min. Se reinicia al recuperar la señal.
- **Respuestas del servidor:**
  - `401`: se pausa la sincronización hasta renovar la sesión; la bandeja no se toca.
  - `409` o `422`: rechazado, va a revisión.
  - `5xx` o error de red: se reintenta.

### 4.4 Sesión sin conexión

- Hoy un `401` sin red cierra la sesión. Con este plan, sin red no se cierra nunca: se renueva al volver la señal.
- **Gracia sin conexión configurable** (propuesta: 72 h). Pasado ese tiempo la app pide conectarse para seguir, pero no borra lo pendiente.
- **Cerrar sesión con cosas por subir:** se bloquea con aviso ("Tienes 4 cobros sin subir"). Solo el administrador puede forzar el descarte.
- **Una base por negocio y usuario** (`cf_{negocio}_{usuario}`). Se borra al cerrar sesión, después de subir todo. Si llega `user-disabled`, sube lo pendiente y borra la base.

## 5. Reglas de negocio en el celular

- **Plan de cuotas:** ya existe en `src/lib/loan`, idéntico a `LoanCalculator`.
- **Reparto del pago en cuotas:** se porta `PaymentAllocator` a `src/lib/payment`, con el mismo fixture compartido que ya usa el plan de cuotas: el JS genera los casos y PHPUnit verifica que salga igual.
- **Topes:**
  - Al prestar, el tope por préstamo y el tope de la ruta en la calle se validan con la última copia.
  - Si con esa copia se pasa del tope, el crédito queda "por aprobar" también en el celular.
  - El servidor vuelve a validar: si al subir resulta que se pasó, lo deja por aprobar y avisa.
- **Códigos:** sin señal el crédito se muestra como "Nuevo · sin número" y el `CR-0123` llega con el pull. El recibo de un pago sin señal lleva el id corto del pago.
- **Saldo y estado:** se calculan en el celular con el plan y los pagos locales (`status()`), así "Hoy" muestra lo que falta aunque no haya red.

## 6. Mapa y GPS

- **Tiles sin conexión:** se porta de Voy Pa Esa `lib/map/offlineMap` y `useOfflineMapArea`.
  - Al preparar la ruta se descargan los tiles alrededor de los clientes: zooms 12–17 con 1 km de margen.
  - Tope de unos 150 MB, borrando primero lo más viejo.
- **Posición:**
  - Se usa `@capacitor/geolocation`, con `watchPosition` en primer plano durante el horario de ruta.
  - Las posiciones se guardan en la tabla local `positions` y suben en lotes a `POST sync/positions` (cada 30 s con red, o todas juntas al volver).
  - El servidor reenvía la última posición por Reverb al panel "En vivo" del dueño.
- **Orden por cercanía y antifraude:** usan la posición local (`orderByProximity`, `isNearHome`). El pago guarda lat/lng y precisión aunque no haya red.
- **GPS con la app cerrada:** pide un plugin de ubicación en segundo plano, el permiso "Siempre" y justificarlo ante las tiendas. Es una fase aparte y opcional.

## 7. Estructura del código

### App

```
src/sync/                     (reemplaza src/offline)
  db/          cobroDb.js (esquema Dexie versionado) · tables.js · openForSession.js
  network/     networkStatus.js (Network + ping + timeouts)
  outbox/      outbox.js (bandeja) · uuid.js (v7) — los tipos de comando los declara cada módulo en su manifiesto (registry/)
  engine/      syncEngine.js (orquesta) · pushSync.js · pullSync.js · backoff.js · leader.js (Web Locks)
  files/       blobStore.js (fotos comprimidas guardadas para subir)
  composables/ useSyncStatus · useLocalQuery (liveQuery → ref) · useOnlineOnly
modules/<módulo>/
  local/       {entidad}Local.js     lecturas y escrituras en la base local (el "repository" local)
  commands/    {verbo}{Entidad}.js   validar → aplicar local → poner en la bandeja (una transacción)
  repositories/                      HTTP, solo para lo que necesita conexión
  composables/ queries leen de local/ en lo que funciona sin conexión; mutations llaman a commands/
lib/payment/   allocator.js (PaymentAllocator en JS)
lib/map/       offlineMap.js, offlineStore.js (de Voy Pa Esa)
components/ui/feedback/  AppSyncPill, AppOfflineBanner, AppOnlineOnly (ya diseñados)
modules/sync/  pantalla "Sincronización": pendientes, errores, reintentar, "Para revisar"
```

- El guardián de arquitectura suma reglas:
  - `local/` y `commands/` no importan `vue` ni `@/lib/http`;
  - una vista no importa `@/sync/db`;
  - un comando exporta una sola función con el nombre del archivo.
- **Las rutas declaran `meta.offline: true`.** Sin red, las demás muestran `AppOnlineOnly` y el menú las marca.

### API

```
app/Http/Modules/Sync/
  Controllers/SyncController.php      pull · push · positions · ping
  Services/PullChangesService · PushCommandsService · RecordPositionsService
  Handlers/                           un handler por tipo de comando → llama al service de hoy
  Repositories/SyncCommandRepository · SyncChangeRepository
  Models/SyncCommand · SyncDeletion · Position
app/Traits/Syncable.php               sync_version en saving, registro de borrados
database/migrations/tenant/           sync_version + índice en clients, loans, payments, collection_visits, expenses,
                                      payment_methods, business_settings · sync_commands · sync_deletions · positions
app/Http/Modules/Expenses/            módulo nuevo (categorías, gastos, tope diario)
```

## 8. Rendimiento y escala

- **Celular:**
  - Índices Dexie por `routeId`, `clientId`, `loanId`, `documentNumber`, `status` y `syncVersion`.
  - Listas paginadas sobre la base local; virtualización si una lista pasa de 300 filas.
  - Escrituras con `bulkPut` por página.
- **Retención en el celular:** pagos y gastos de 60 días; créditos cerrados de hace más de 90 días se borran (siguen en el servidor). Una ruta grande queda en unos pocos MB.
- **Sin bloquear la pantalla:**
  - El motor corre fuera del hilo de render (`requestIdleCallback` y lotes).
  - Si el bootstrap pasa de 5.000 registros, el pull se mueve a un Web Worker.
- **Servidor:**
  - El pull es una consulta por tabla con `where sync_version > ? order by sync_version limit ?` sobre un índice: cuesta lo mismo con 10 o con 10.000 cobradores.
  - El push en lotes baja las peticiones unas 20 veces.
  - Lo pesado (fotos, push, Reverb) va a cola.
  - Límite de peticiones por dispositivo.
- **Red:** respuestas comprimidas con gzip; solo cambios, nunca la ruta entera salvo el primer arranque.

## 9. Fases

| Fase | Entrega | Se acepta cuando |
|---|---|---|
| **0. Cimientos** | `src/sync` (Dexie, red, bandeja, motor, `useLocalQuery`), pantalla de sincronización, píldora y banner. API: `Syncable`, `sync_version`, `sync_commands`, `sync/ping`, `pull`, `push` vacío. Vitest en la app. | En modo avión la app abre con la sesión y muestra "Sin señal"; el motor sube y baja contra el API en pruebas. |
| **1. Cobrar sin señal** | Pull de la ruta; "Hoy" y "Mi ruta" desde la base local; `payment.create` y `payment.no_pay` como comandos; recibo local; `PaymentAllocator` en JS con fixture compartido; `recorded_at` del celular. | En modo avión: cobrar 10 clientes (con foto), cerrar la app, volver con señal → 10 pagos en el servidor, con su hora real y ninguno doble, aunque la red se corte a la mitad. |
| **2. Clientes y créditos** | `client.create/update` (con foto), `loan.create/renew` con plan y topes locales, dependencias cliente → crédito → pago. | Crear cliente, prestarle y cobrarle la primera cuota sin señal, y que suba todo en orden. |
| **3. Gastos y Mi caja** | Módulo de gastos (API y app), `expense.create`, resumen de caja local. | Gastos sin señal con foto y tope diario; la caja cuadra igual en el celular y en el servidor. |
| **4. Mapa y GPS** | Tiles sin conexión (de Voy Pa Esa), `@capacitor/geolocation`, posiciones en lote, "En vivo" del dueño por Reverb. | En modo avión el mapa de la ruta se ve y el orden por cercanía funciona; al volver la señal, el rastro aparece en el panel del dueño. |
| **5. Endurecer** | "Para revisar" para el administrador, gracia de sesión, cierre de sesión protegido, retención, métricas de sincronización y pruebas de estrés (500 comandos, red intermitente). | Pruebas automáticas en verde; ninguna pérdida de datos en las pruebas de corte. |
| 4b | GPS con la app cerrada (plugin de segundo plano, permiso "Siempre"). | Con la app cerrada, el rastro sigue llegando al panel del dueño. |

Las fases 0 y 1 son el corazón: con ellas el cobrador ya trabaja sin señal en lo más importante.

## 10. Decisiones tomadas

1. **Aprobar, rechazar y anular:** solo con conexión.
2. **Gracia de sesión sin conexión:** 72 h.
3. **GPS con la app cerrada (4b):** se hace ahora, junto con la fase 4.
4. **Arranque:** todo de una vez, sobre el módulo de Pagos tal como está.

## 11. Contrato exacto entre la app y el API

Todas las rutas van con `tenancy.header` + `auth:api` + `route.active` (headers `X-Tenant-ID` y `X-Route-ID`), bajo `tenant/sync/…`. Respuestas con el sobre de siempre (`Result` → `{ success, message, data }`).

### `GET sync/ping`

`data: { server_time: ISO-8601 }`. Liviano: sin consultas a la base.

### `GET sync/pull?cursor=0&limit=500`

```js
data: {
  cursor: 1234,          // la siguiente llamada manda este valor
  has_more: false,
  reset: false,          // true: el celular debe borrar su copia y bajar todo de nuevo (cambió la ruta o el alcance)
  server_time: '…',
  route_id: '…',
  changes: {
    clients:  [ ClientResource + { sync_version } ],
    loans:    [ LoanResource con installments y charges/disbursements + { client_id, collection_route_id, renewed_from_id, created_by_id, sync_version } ],
    payments: [ PaymentResource con allocations, method, loan + { loan_id, client_id, collection_route_id, payment_method_id, collected_by_id, latitude, longitude, location_accuracy, sync_version } ],
    visits:   [ { id, loan_id, client_id, collection_route_id, reason, reason_label, note, latitude, longitude, distance_meters, visited_by_id, recorded_at, sync_version } ],
    expenses: [ ExpenseResource + { sync_version } ],
    expense_categories: [ { id, name, daily_cap, requires_photo, is_active, sync_version } ],
    payment_methods:    [ PaymentMethodResource + { sync_version } ],
    settings:  [ { …BusinessSetting, sync_version } ],      // una sola fila
    routes:    [ { id, name, color, …topes, sync_version } ], // la ruta activa
    holidays:  [ { date, name } ],                            // completos, solo en la primera página
  },
  deletions: [ { table: 'payments', id: '…' } ],
}
```

- `sync_version` sale de la secuencia global `sync_version_seq`. Cada tabla devuelve sus filas con `sync_version > cursor`, ordenadas, hasta `limit`.
- **Cursor seguro:** si alguna tabla llenó el límite, el cursor nuevo es la menor de las últimas versiones de esas tablas, y se quitan las filas con versión mayor (vuelven en la siguiente página). Así nunca se salta nada.
- **Ventana de asentamiento:** solo se devuelven filas con `updated_at` de hace más de 2 s, para no adelantar el cursor sobre una transacción que todavía no termina.
- **Alcance:** créditos de la ruta activa (todos los estados); clientes con un crédito en la ruta o creados por el usuario, más los clientes de los créditos de la misma página aunque su versión sea vieja; pagos y visitas de la ruta de los últimos 60 días; gastos de la ruta de los últimos 60 días.
- Un cambio de las cuotas o de los pagos de un crédito sube la versión del crédito (las cuotas viajan dentro de él).

### `POST sync/push`

JSON `{ commands: [...] }`, o multipart con `commands` (JSON en texto) y los archivos como `files[<command_id>][<campo>]`. Hasta 25 comandos.

```js
command = { id, type, entity_id, payload, recorded_at, depends_on: [] }
data: { results: [ { id, status: 'applied' | 'duplicate' | 'rejected' | 'retry', code, message, data } ] }
```

| type | Service | payload |
|---|---|---|
| `payment.create` | `CreatePaymentService` | `loan_id, amount, payment_method_id, latitude, longitude, location_accuracy, note` + archivo `evidence` |
| `payment.no_pay` | `CreateVisitPaymentService` | `loan_id, reason, note, latitude, longitude` |
| `client.create` | `CreateClientService` | lo de `CreateClientRequest` + archivos `photo`, `document_photo`, `house_photo`, `business_photo` |
| `client.update` | `UpdateClientService` | ídem, con `remove_<foto>` |
| `loan.create` | `CreateLoanService` | lo de `CreateLoanRequest` |
| `loan.renew` | `RenewLoanService` | lo de `RenewLoanRequest` + `previous_loan_id` |
| `expense.create` | `CreateExpenseService` | `expense_category_id, amount, note, latitude, longitude` + archivo `evidence` |

- `entity_id` es el id del registro que se crea o se toca: los services aceptan ese id y son idempotentes con él.
- `recorded_at` se acepta si no está más de 5 min en el futuro ni tiene más de 7 días; si no, se usa la hora del servidor. `created_at` queda como hora de llegada.
- Validación con las mismas reglas del FormRequest de cada endpoint. Error de validación, 404, 409 o 422 → `rejected` con el mensaje. Error inesperado → `retry`.
- `sync_commands` guarda cada comando con su resultado: si un aplicado vuelve, responde `duplicate` sin aplicarlo otra vez. Un `rejected` que vuelve ("Reintentar") se evalúa de nuevo: la oficina ya pudo abrir la caja o reasignar la ruta.
- Los comandos de un lote se aplican en orden; si uno queda en `retry`, los que dependen de él también quedan en `retry`.

**Además del contrato inicial:**

- Cada resultado `applied`, `duplicate` o `rejected` trae `changes` con la forma del pull (la versión del servidor de lo que tocó): el celular la guarda y saca el comando en una transacción.
- Tipos nuevos: `visit_note.create` (nota rápida del "no pagó") y `client.locate` (la casa del cliente desde el cobro).
- El pull baja también `visit_notes` y `expense_categories`; en la primera página se crean las de siempre si el negocio no tiene.

### `POST sync/positions`

`{ positions: [ { id, latitude, longitude, accuracy, speed, heading, battery, recorded_at } ] }` → `data: { saved: n }`. Ignora ids repetidos. La última posición sale por Reverb en `tenant.{tenantId}.live` (evento `position.updated`: `user_id, name, route_id, latitude, longitude, accuracy, recorded_at`). Hasta 500 por lote.

### Lecturas para la oficina

- `GET sync/live` (routes-live): última posición de hoy de cada cobrador. `GET sync/trail/{userId}`: su recorrido del día.
- `GET dashboard/business` (dashboard-business, o routes-live solo con los cobradores): el panel; cada bloque sale según el permiso de lo que muestra (cobros, cartera, gastos, en vivo, aprobar).
