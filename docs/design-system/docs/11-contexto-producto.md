# Contexto del producto

Cobro Fácil es una app de cobro diario para negocios que prestan dinero y cobran por cuotas (diarias, semanales, quincenales, mensuales o cada N días), muy común en Colombia. Es multitenant como Blyfast: cada negocio se registra, elige su plan y crea sus usuarios, roles y rutas.

## Quién la usa

- **Dueño**: panel, mapa en vivo, liquidación, caja y reglas del negocio.
- **Administrador**: liquida, recarga bases, crea usuarios y clientes.
- **Supervisor**: mapa en vivo de sus rutas y aprobación de créditos sobre el tope.
- **Cobrador**: en la calle con el celular. Cobra, presta, registra gastos y cierra su caja, con o sin señal.
- **Súper administrador (plataforma)**: los negocios, sus planes y su facturación.

## Vocabulario (escribir así en la interfaz)

| Palabra | Qué es |
|---|---|
| Crédito | El préstamo con su plan de cuotas |
| Cuota | Lo que se paga cada vez |
| Ruta | Grupo de clientes que cobra uno o varios cobradores |
| Base | La plata con la que sale el cobrador a dar cambio o prestar |
| En la calle | Lo que deben los clientes (cartera) |
| Liquidar | Cuadrar al final del día lo que el cobrador entrega |
| Renovar | Prestar de nuevo descontando el saldo |
| Atrasado / En mora | 1–2 cuotas vencidas / 3 o más (configurable) |
| Doble | Hoy debe la cuota atrasada + la de hoy |

## Pantallas

El prototipo (`preview/pantallas.html`) tiene 39 pantallas: acceso (splash, bienvenida, login, registro del negocio, planes), dueño (panel, en vivo, rutas, zonas, detalle de ruta, clientes, ficha, créditos, detalle, nuevo, renovar, pagos, liquidación, liquidar a un cobrador, bases, gastos, reportes, bitácora, usuarios, nuevo usuario, roles, medios de pago, configuración, plan, notificaciones), cobrador (hoy, mi ruta, registrar pago, recibo, mi caja, gasto, sincronización, clientes, nuevo crédito), plataforma (negocios) y marca.
