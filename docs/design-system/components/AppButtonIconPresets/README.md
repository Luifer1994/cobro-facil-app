# AppButtonIconPresets

27 discos de ícono ya decididos (AppButtonIconClose, AppButtonIconQr…). Cada uno es AppButtonIcon (→ AppButton) + su preset.

**Archivo:** `starter/src/components/ui/buttons/buttonPresets.js` · **Grupo:** Acciones

## Uso

```vue
<AppButtonIconQr />
<AppButtonIconLocate />
```

## Reglas

- `label` siempre: es el nombre accesible y el tooltip.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonIconPresets } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.
