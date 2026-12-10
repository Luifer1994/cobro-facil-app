# Colores

Esmeralda por la plata que entra, oro por la moneda y papel con un toque verde. Todo es un token con el mismo nombre en claro y oscuro: los componentes nunca escriben un hex ni `dark:`.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `background` | #f2f4f1 | #08110d | Fondo de la app |
| `card` | #ffffff | #111c17 | Tarjetas, hojas, discos |
| `muted` | #e8ece7 | #1b2822 | Chips, segmentados, campos apagados |
| `field` | #ffffff | #0c1612 | Interior de los campos |
| `border` | #dfe5de | #22322a | Bordes de tablas y campos |
| `input` | #c9d2ca | #34463d | Borde de control (3:1) |
| `foreground` | #0e1a15 | #eef3f0 | Texto |
| `muted-foreground` | #5b6a62 | #93a39a | Texto secundario |
| `primary` | #0b6e4f | #2fbf85 | Acción principal, "la plata que entra" |
| `primary-soft` | #dcf0e5 | #133528 | Elegido, cuota pagada, avatar |
| `accent` | #f2b231 | #f5c04f | Oro: metas, cuota de hoy, chulo del logo |
| `accent-soft` | #fbf0d2 | #2e2611 | Avisos de dinero |
| `hero` | #0c3a2b | #0f2e23 | Bóveda: caja del día |
| `hero-muted` | #9fc0b1 | #8fb5a4 | Texto sobre la bóveda |
| `success` | #1d7a3a | #5ccb7b | Al día |
| `warning` | #b45309 | #f0a35a | Atrasado, "Doble" |
| `danger` | #c22f2b | #ff7a72 | En mora, no pagó |
| `info` | #1e5bb8 | #84abff | Información, GPS |

## Reglas

- **Plano.** Sin sombras en botones ni tarjetas: la separación la hace el color (`background` → `card` → `muted`). Solo lo que flota sobre el mapa lleva `shadow-pop`.
- **El oro no es un estado.** `accent` es la meta y la cuota de hoy; "Atrasado" usa `warning` (naranja) y "En mora" `danger`. Nunca se confunden.
- **Estado con palabra.** Cada color de estado va con su texto ("Al día", "Atrasado", "En mora", "Doble").
- **Contraste.** Todos los pares de texto pasan 4,5:1 y los bordes de control 3:1 en los dos temas.
- Los colores de ruta (verde, mostaza, azul, ladrillo, morado) solo identifican rutas en el mapa y en las barras.
