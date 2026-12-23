# Publicación en App Store y Google Play

Textos y respuestas para las fichas. Describen lo que la app hace de verdad: si cambia un permiso o un dato, se cambia aquí y en
`src/modules/legal/content/privacy.js`. Este repositorio es público: aquí no van claves ni la contraseña de la cuenta de prueba.

| | iOS | Android |
|---|---|---|
| Identificador | `co.cobrofacil.app` | `co.cobrofacil.app` |
| Cómo se distribuye | No listada: solo con el enlace | Ficha en Google Play (Play no tiene «solo por enlace») |
| Quién entra | Solo quien tenga una cuenta creada por su negocio | Igual |
| Despliegue | `.github/workflows/mobile-release.yml` → TestFlight | El mismo → prueba interna |

## Ficha

- **Nombre:** Cobro Fácil
- **Subtítulo (iOS, 30):** Cartera y rutas de cobro
- **Descripción corta (Android, 80):** Clientes, créditos, cobros y rutas de tu negocio, aunque no haya señal.
- **Categoría:** Negocios
- **Palabras clave (iOS, 100):** cartera,cobros,ruta,cobrador,creditos,clientes,caja,gastos,recaudo,negocio,recibos
- **Soporte:** `https://cobrofacil.co`
- **Privacidad:** `https://app.cobrofacil.co/legal/privacy`
- **Eliminar la cuenta:** `https://app.cobrofacil.co/legal/delete-account`

**Descripción**

> Cobro Fácil es la herramienta de trabajo de los negocios que manejan su propia cartera y cobran en ruta.
>
> • Clientes, créditos, cuotas y saldos en un solo lugar.
> • Registro de pagos, visitas y gastos, con foto de soporte y recibo.
> • Ruta del día ordenada por cercanía, con mapa.
> • Cajas y liquidación de cada cobrador.
> • Funciona sin señal y se sincroniza sola cuando vuelve.
>
> La app no ofrece ni aprueba préstamos al público, no conecta personas con prestamistas y no recibe ni mueve dinero.
> No tiene registro abierto: la cuenta la crea cada negocio para su equipo.

## Notas para la revisión (iOS, en inglés)

> Cobro Fácil is a back-office tool for small businesses that manage their own credit portfolio and collect payments in person.
> It is used only by the business staff (owner, supervisors and collectors). There is no public sign-up: each business creates
> the accounts for its own team, so we are requesting Unlisted App Distribution.
>
> The app does not offer, broker or approve loans to the public; borrowers never use it. It keeps the business's records:
> it does not process payments or move money, and it has no in-app purchases.
>
> Background location: only while a collector is inside the route hours set by the business, to show the live map and the route
> of the day to that business. It is off outside those hours and the user can deny it and keep working.
>
> Steps: sign in with the demo account, open "Mi ruta" and record a payment.

## Permisos

| Permiso | Para qué |
|---|---|
| Ubicación (precisa) | Ordenar la ruta y guardar dónde se registró un cobro |
| Ubicación en segundo plano (iOS) / servicio en primer plano de ubicación (Android) | Mapa en vivo durante el horario de ruta |
| Cámara y fotos | Fotos del cliente, soportes de pago y de gastos |
| Notificaciones | Avisos del trabajo, como un crédito por aprobar |

Android no pide `ACCESS_BACKGROUND_LOCATION`, contactos, llamadas ni acceso a toda la galería. El servicio en primer plano
(`FOREGROUND_SERVICE_LOCATION`) se declara en Play Console con un video corto que muestre el aviso fijo durante la ruta.

## Privacidad (datos que se declaran)

Todos vinculados a la identidad, solo para que la app funcione, sin publicidad ni rastreo: nombre, correo, teléfono, dirección,
documento, ubicación precisa, fotos, información financiera (créditos y pagos que registra el negocio), identificador de
notificaciones y registros de errores. Viajan cifrados y se puede pedir que se borren.

## Reglas a tener en cuenta

- **Google Play** pide cuenta de **organización** a quien ofrece productos o servicios financieros, incluidos préstamos
  ([tipo de cuenta](https://support.google.com/googleplay/android-developer/answer/13634885)). La página no aclara el caso de una
  herramienta interna de gestión: hay que declarar las funciones financieras con la verdad y aceptar lo que decida Google.
- Las cuentas **personales** creadas después del 13 de noviembre de 2023 necesitan una prueba cerrada con 12 personas durante 14 días
  seguidos antes de pasar a producción ([requisito](https://support.google.com/googleplay/android-developer/answer/14151465)).
- **Apple**: la distribución no listada se pide en un formulario aparte, con la app ya enviada a revisión
  ([guía](https://developer.apple.com/support/unlisted-app-distribution/)).
