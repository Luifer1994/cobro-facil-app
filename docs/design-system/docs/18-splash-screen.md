# Splash screen

El mismo primer cuadro en iOS, Android y web: la bóveda esmeralda (#0C3A2B) con la moneda en blanco y el chulo en oro, sin texto. En oscuro: fondo #08110D, arco #2FBF85 y chulo #F5C04F.

- **Web:** `starter/index.html` pinta `#cf-splash` y dibuja el chulo ("cuota cobrada"). `lib/splash.js` lo retira cuando el router está listo.
- **iOS:** `brand/splash/ios`: `LaunchScreen.storyboard` + `SplashBackground` (claro/oscuro) + `SplashMark` @1x @2x @3x a 172 pt.
- **Android:** `brand/splash/android`: `Theme.SplashScreen` (core-splashscreen), colores en `values` y `values-night`, ícono animado en `drawable-v31` (rebote de la moneda y el chulo se dibuja en 700 ms) y estático en `drawable`.
- **Capacitor:** `capacitor.config.json` con `launchAutoHide: false` y `assets/` para `npx @capacitor/assets generate`.

Detalle de cada archivo en `brand/splash/README.md`.
