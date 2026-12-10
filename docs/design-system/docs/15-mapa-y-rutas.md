# Mapa, rutas y ubicación

- **Producción:** `AppMap` usa MapLibre GL + OpenStreetMap (`VITE_MAP_STYLE_URL`, p. ej. OpenFreeMap): sin cuota por carga. `MapPreview` tiene la misma API (`stops`, `me`, `route`) para maquetas y mientras carga.
- **Ubicación del cliente:** `AppLocationPicker` toma el GPS al crear el crédito y pone el pin; el cobrador lo arrastra a la casa exacta. Se guarda lat/lng y precisión.
- **Mi ruta:** los pendientes de hoy en orden de cercanía (`orderByProximity`, vecino más cercano desde el cobrador). Al cobrar o marcar "No pagó", el cliente sale del mapa de hoy y el orden se recalcula.
- **En vivo:** el cobrador envía su posición cada 15 s solo en horario de ruta; el dueño la ve con el rastro del día. Sin señal: "sin señal hace N min".
- **Antifraude:** `isNearHome(posición, casa, 300)`: si el pago se registra más lejos (configurable), se marca y aparece en "Para revisar".
- **Zonas:** cada ruta tiene color y zona; los clientes se mueven de ruta desde el mapa y el cobrador lo ve en su próxima sincronización.
