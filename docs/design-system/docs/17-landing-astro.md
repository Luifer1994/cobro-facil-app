# Landing (Astro)

`landing/` es la página pública de Cobro Fácil en Astro, con los mismos tokens y la misma marca. Vive en su propio repo, cobro-facil-landing: inicio, precio único, funciones, calculadora, guías, preguntas y documentos legales. Su README dice dónde se cambia cada cosa.

```bash
cd landing && npm install && npm run dev
```

## SEO

- `<title>` y `description` por página, `og:image` 1200×630 con el logo sobre la bóveda y `lang="es-CO"`. Solo en español.
- Datos estructurados `SoftwareApplication` con un solo precio, preguntas, migas y artículos.
- `robots.txt` y sitemap. Sin rastreadores de terceros.
- El botón principal pide el acceso por WhatsApp: no hay registro público.
