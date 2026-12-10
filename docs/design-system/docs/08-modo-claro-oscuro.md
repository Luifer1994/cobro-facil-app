# Modo claro y oscuro

- `useTheme()` pone `.dark` y `data-theme` en `<html>` (sistema, claro u oscuro) y lo guarda en `uiStore`. `index.html` lo aplica antes de pintar: no hay parpadeo.
- Los tokens cambian solos: los componentes no escriben `dark:`.
- El oscuro no es un negativo: fondo casi negro verdoso (#08110D), tarjetas #111C17, esmeralda más claro (#2FBF85) y oro más claro (#F5C04F) para mantener el contraste.
- La bóveda (`hero`) sigue esmeralda profundo en los dos temas: es la marca.
- Mapas: los tokens `--map-*` cambian con el tema.
- `AppThemeToggle` va siempre junto al avatar, también en el login.
