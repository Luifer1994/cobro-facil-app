# Tailwind 4

`src/styles/main.css` declara los tokens (claro en `:root`, oscuro en `.dark`) y los expone con `@theme inline`: existen `bg-card`, `text-muted-foreground`, `bg-hero`, `text-primary-soft-foreground`, `ring-primary`, `font-display`…

```css
@layer theme, base, primevue;
@import "tailwindcss";
@plugin "@iconify/tailwind4";          /* íconos Solar: icon-[solar--hand-money-linear] */
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));
```

## Reglas

- Solo tokens: `bg-card`, nunca `bg-white`; `text-danger`, nunca `text-red-600`.
- Tipografía por escala (`text-display-md`, `text-heading-md`, `text-body-sm`, `text-caption`) y `font-display` (Sora) para cifras y títulos.
- Cifras con `tabular-nums` y `whitespace-nowrap`: un monto nunca se parte en dos líneas.
- Espacios con `gap`, no con márgenes entre hermanos.
- Radios: `rounded-[20px]` tarjetas, `rounded-3xl` la bóveda, `rounded-2xl` campos, `rounded-full` botones y chips.
- Quiebres: `md` 768 (tabla en vez de tarjetas), `lg` 1024 (riel lateral en vez de dock), `xl` 1280 (barra lateral completa).
