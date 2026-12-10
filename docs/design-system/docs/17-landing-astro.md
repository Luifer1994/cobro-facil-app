# Landing (Astro)

`landing/` es la página pública de Cobro Fácil en Astro, con los mismos tokens y la misma marca. Secciones: héroe con la caja del día, cómo funciona (prestar → cobrar → liquidar), funciones (rutas por cercanía, sin señal, mapa en vivo, liquidación, QR y recibos), planes, preguntas frecuentes y pie.

```bash
cd landing && npm install && npm run dev
```

## SEO

- `<title>` y `description` por página, `og:image` 1200×630 con el logo sobre la bóveda, `lang="es-CO"` y versión en inglés en `/en/`.
- Datos estructurados `SoftwareApplication` (categoría FinanceApplication, ofertas por plan).
- `robots.txt` y sitemap. Sin rastreadores de terceros.
- El botón principal lleva al registro del negocio en la app (`app.cobrofacil.co/auth/negocio`).
