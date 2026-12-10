# cobro-facil-app

App de Cobro Fácil: Vue 3, PrimeVue 4, Tailwind 4, TanStack Query, Zod, Pinia y Capacitor. Arranca del [esqueleto](https://github.com/Luifer1994/skeleton-app) y usa el **sistema de diseño de Cobro Fácil**, que vive en [`docs/design-system`](docs/design-system/LEEME.md): marca, tokens, 172 componentes `App*`, guías del negocio y prototipo de pantallas.

- Solo en español y en tema claro por defecto (el oscuro, si la persona lo elige).
- No hay registro público: el dueño de la plataforma registra los negocios en "Negocios".
- Compacta y pensada primero para celular: controles de 40 px, texto base de 14 px y el contenido a todo el ancho.
- Documentación navegable del sistema: `docs/design-system/index.html`.

Las reglas están en [docs/ARQUITECTURA_FRONTEND.md](docs/ARQUITECTURA_FRONTEND.md) y se comprueban solas:

- Todo import usa `@/` y entra por el `index.js` de la carpeta.
- PrimeVue solo vive dentro de `src/components/ui`, en componentes `App*`: ni con `import` ni con la etiqueta en otra plantilla.
- Vistas y layouts sin lógica: solo `App*` y su composable.
- Solo tokens de color: nada de hex ni `dark:` en vistas, layouts y componentes de módulo.

`npm run dev` muestra el error encima de la app si rompes una, `npm run build` falla y `npm run lint:arch` la revisa a mano.

`src/lib` trae lo reutilizable: HTTP, query keys, Zod, formato de pesos y fechas, cuotas y festivos (`loan`), geo, almacenamiento, descargas y native (safe area, splash, status bar, botón atrás, archivos, enlaces externos, badge y live update).

```bash
cp .env.example .env
npm install
npm run dev   # http://localhost:3012, la API en http://localhost:8010
```

App nativa, cuando toque:

```bash
npx cap add ios
npx cap add android
npx cap sync
```

Los íconos, splash y colores nativos están en `docs/design-system/brand` (ver `docs/design-system/docs/18-splash-screen.md`). Live update queda apagado hasta definir `VITE_CAPAWESOME_APP_ID`.
