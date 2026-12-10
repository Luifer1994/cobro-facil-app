# Layouts y responsive

| Ancho | Navegación | Listados | Mapa |
|---|---|---|---|
| < 1024 px | `AppBottomDock`: píldora flotante, máximo 5 ítems | Tarjetas, scroll infinito (`< md`) | Hoja inferior (`AppBottomSheet`) |
| 1024–1279 px | `AppSideNav` en riel de 88 px | Tabla | Panel lateral |
| ≥ 1280 px | `AppSideNav` de 264 px con el negocio y grupos (Operación, Caja, Análisis, Ajustes) | Tabla paginada | Panel lateral de 408 px |

## Layouts

- **AppLayout** (cobrador): topbar con `AppSyncPill`, contenido y dock (Hoy · Ruta · Crédito · Caja · Sync).
- **AdminLayout** (dueño, administrador, supervisor): mismo armazón con `adminNavigation` y contadores (liquidaciones pendientes).
- **MapLayout**: Mi ruta, En vivo y Zonas. Mapa de fondo, controles flotantes y hoja/panel.
- **AuthLayout**: bóveda esmeralda con el claim + columna de 440 px.

Cada ruta declara su layout en el router del módulo. `meta.showBackButton` cambia el logo por "volver" y `meta.hideBottomNav` oculta el dock (Registrar pago, para que el teclado tenga todo el alto).

Nada se aplasta: cambia de forma. Los indicadores pasan de 4 columnas a 2, la tabla a tarjetas y el panel del mapa a hoja.
