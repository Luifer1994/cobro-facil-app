# Splash screen · Cobro Fácil

El mismo primer cuadro en iOS, Android y web: la **bóveda esmeralda** con la moneda (arco blanco) y el chulo oro, sin texto.
En modo oscuro el fondo pasa a casi negro (#08110D), el arco a esmeralda claro y el chulo a oro claro.
La web (`starter/index.html`, `#cf-splash`) dibuja el chulo como "cuota cobrada" y se retira con `lib/splash.js`.

| Archivo | Para qué |
|---|---|
| `ios/App/App/Base.lproj/LaunchScreen.storyboard` | Pantalla de arranque de iOS: fondo `SplashBackground` + `SplashMark` centrado a 172 pt |
| `ios/App/App/Assets.xcassets/SplashBackground.colorset` | #0C3A2B (claro) · #08110D (oscuro) |
| `ios/App/App/Assets.xcassets/SplashMark.imageset` | Isotipo @1x @2x @3x, claro y oscuro |
| `android/app/src/main/res/values*/splash_colors.xml` | Colores de Android, claro y `values-night` |
| `android/app/src/main/res/values/styles.xml` | `Theme.SplashScreen` (core-splashscreen) |
| `android/app/src/main/res/drawable-v31/splash_icon.xml` | Ícono animado (Android 12+): rebote de la moneda y el chulo se dibuja en 700 ms |
| `android/app/src/main/res/drawable/splash_icon.xml` | Ícono estático (Android 6–11) |
| `capacitor/capacitor.config.json` + `capacitor/assets/` | Para `npx @capacitor/assets generate` (ícono 1024, splash 2732) |
| `svg/` y `png/` | Las mismas pantallas para tiendas, presentaciones y pruebas |

## Cómo instalarlo

1. Copia `ios/` y `android/` sobre las carpetas del proyecto Capacitor (respeta las rutas).
2. Copia `capacitor/capacitor.config.json` (o fusiona `plugins.SplashScreen`).
3. `npx @capacitor/assets generate --assetPath brand/splash/capacitor/assets` para los íconos y splash heredados.
4. `launchAutoHide: false`: la app retira el splash cuando el router está listo (`hideNativeSplash()` y `hideSplash()` en `main.js`), así no se ve un cuadro en blanco.
