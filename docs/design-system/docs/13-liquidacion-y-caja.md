# Liquidación, bases y gastos

```
debe entregar en efectivo = base + cobrado en efectivo + recargas − préstamos entregados en efectivo − gastos
```

- Las transferencias (Nequi, Bancolombia, Daviplata, Bre-B…) no entran al efectivo: se confirman aparte contra la app del banco.
- `AppCashCount` cuenta billetes (100, 50, 20, 10, 5, 2 y 1 mil) y monedas, y muestra "Cuadra exacto" o "Faltan / Sobran $ X".
- La base puede quedar en cero: el administrador la recarga durante el día y el cobrador lo ve en su celular.
- Gastos por categoría (gasolina, alimentación, recargas, parqueadero…) con tope diario y foto opcional u obligatoria.
- Cada cierre queda en la bitácora con quién liquidó y la nota.
- Medios de pago: el negocio sube la imagen del QR que descarga de Nequi o su banco; el cobrador la muestra con el valor a pagar (`AppQrCard`) y pide la captura como evidencia.
