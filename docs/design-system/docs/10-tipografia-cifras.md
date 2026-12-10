# Tipografía y cifras

- **Sora** (600–700) para títulos y montos: números redondos y anchos que se leen de lejos y con sol.
- **Plus Jakarta Sans** para todo lo demás (la misma de Voy Pa Esa y Blyfast).

| Estilo | Uso |
|---|---|
| Display 34 · Sora 700 | Títulos de página grandes |
| Cifra héroe 36 · Sora 700 | La caja del día |
| H1 26 · H2 19 · H3 16 | Títulos y tarjetas |
| Texto 15 · pequeño 13,5 · caption 12 | Cuerpo, subtítulos, etiquetas |
| Etiqueta 11,5 · 700 · mayúsculas · tracking 0,08em | "JUEVES 10 DE DICIEMBRE" |

## Cifras

- Pesos colombianos sin decimales, con punto de miles y espacio fijo: `$ 1.250.000` (`money()` de `lib/format.js`).
- Millones abreviados solo en indicadores: `$ 48,6 M` (`moneyShort()`).
- Siempre `tabular-nums` y `whitespace-nowrap`.
- Fechas y horas es-CO, 12 horas: "jue 10 dic · 8:42 a. m.". Porcentajes con espacio: "20 %".
