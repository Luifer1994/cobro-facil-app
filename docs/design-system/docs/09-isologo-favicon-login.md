# Isologo, íconos y login

## Isotipo

Una moneda en forma de C que se cierra con un chulo: cada cuota cobrada. Arco en `primary` y chulo en `accent`. `AppMark` lo dibuja en SVG en línea para que siga los tokens; `AppLogo` suma "Cobro **Fácil**" en Sora 700 ("Fácil" en esmeralda; sobre la bóveda, en oro).

| Archivo (`brand/`) | Uso |
|---|---|
| `mark-color.svg` · `mark-white.svg` · `mark-dark.svg` | Isotipo sobre claro, sobre esmeralda, en oscuro |
| `logo-color.svg` · `logo-white.svg` · `logo-dark.svg` (+ PNG) | Logo completo |
| `app-icon.svg` · `app-icon-square.svg` · `icon-1024.png` | Ícono de app (tiendas: cuadrado, sin transparencia) |
| `icon-maskable.svg` · `icon-maskable-512.png` | Android adaptativo / PWA maskable (zona segura del 80 %) |
| `icon-192.png` · `icon-512.png` · `apple-touch-icon.png` · `favicon.svg` · `favicon-32.png` | PWA, iOS y navegador |
| `manifest.webmanifest` | PWA: `theme_color` #0B6E4F, `background_color` #0C3A2B |
| `splash/` | Splash de iOS, Android y Capacitor (ver 18-splash-screen.md) |

## Uso

- Aire alrededor igual a la altura del chulo. Nunca sombra ni otro color en el chulo.
- En textos: "Cobro Fácil", con tilde y separado. Nunca "CobroFacil" ni "COBRO FÁCIL".

## Login (AuthLayout)

Bóveda esmeralda con "Tu cartera al día, cobro por cobro." y la columna de 440 px. El login pide celular o correo y contraseña; quien trabaja en varios negocios elige en cuál va a cobrar hoy. "Registrar mi negocio" abre el registro en 3 pasos (datos, cómo presta, plan).
