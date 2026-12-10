# cobro-facil-app

App de Cobro Fácil. Arranca del [esqueleto](https://github.com/Luifer1994/skeleton-app). Vue 3, PrimeVue 4, TanStack Query, Zod, Pinia y Capacitor. Misma forma de carpetas que Blyfast: cada módulo con composables, repositories, validations, views y router.

Las reglas están en [docs/ARQUITECTURA_FRONTEND.md](docs/ARQUITECTURA_FRONTEND.md) y se comprueban solas:

- Todo import usa `@/` y entra por el `index.js` de la carpeta.
- PrimeVue solo se importa dentro de `src/components/ui`, en componentes `App*`.
- Vistas y layouts sin lógica: solo `App*` y su composable.

`npm run dev` muestra el error encima de la app si rompes una, `npm run build` falla y `npm run lint:arch` la revisa a mano.

`src/lib` trae lo reutilizable de la plataforma: HTTP, query keys, Zod, fechas, almacenamiento, descargas y native (safe area, splash, status bar, botón atrás, archivos, enlaces externos, badge y live update). Mapas y geolocalización no vienen: son de cada producto.

```bash
cp .env.example .env
npm install
npm run dev
```

App nativa, cuando toque:

```bash
npx cap add ios
npx cap add android
npx cap sync
```

Live update queda apagado hasta definir `VITE_CAPAWESOME_APP_ID`.
