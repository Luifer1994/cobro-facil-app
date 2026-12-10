# AppButtonPresets

29 botones con texto ya decidido. Cada uno es AppButton + su preset: texto, ícono y variante en un solo lugar.

**Archivo:** `starter/src/components/ui/buttons/buttonPresets.js` · **Grupo:** Acciones

## Uso

```vue
<AppButtonCollect />
<AppButtonNoPay />
<AppButtonSave :loading="isPending" />
```

## Reglas

- Usa el preset antes que escribir el texto a mano: así "Cobrar" o "No pagó" se ven igual en toda la app.
- Colores solo por tokens (`bg-card`, `text-primary`…): funciona igual en claro y oscuro sin `dark:`.
- Plano: sin sombra en botones ni tarjetas. Pesos sin decimales (`money()`), estados con palabra.
- Se importa con alias: `import { AppButtonPresets } from '@/components/ui';`

## Vista previa

Abre [preview.html](preview.html) (claro y oscuro) o la página del componente en `../../index.html`.

## Código (starter)

`starter/src/components/ui/buttons/buttonPresets.js`

```js
import { icons } from '@/components/ui/icons';

// Presets de los botones semánticos: texto, ícono y variante en UN solo lugar.
// AppButtonSave = <AppButton v-bind="buttonPresets.save" />. Cualquier prop se puede sobrescribir.
export const buttonPresets = {
    save: { label: 'Guardar', icon: icons.save, variant: 'primary' },
    cancel: { label: 'Cancelar', variant: 'secondary' },
    delete: { label: 'Eliminar', icon: icons.delete, variant: 'danger' },
    confirm: { label: 'Confirmar', icon: icons.confirm, variant: 'primary' },
    edit: { label: 'Editar', icon: icons.edit, variant: 'secondary' },
    add: { label: 'Agregar', icon: icons.add, variant: 'primary' },
    back: { label: 'Volver', icon: icons.back, variant: 'ghost' },
    close: { label: 'Cerrar', variant: 'secondary' },
    next: { label: 'Continuar', icon: icons.next, iconPos: 'right', variant: 'primary' },
    retry: { label: 'Reintentar', icon: icons.retry, variant: 'secondary' },
    send: { label: 'Enviar', icon: icons.send, iconPos: 'right', variant: 'primary' },
    search: { label: 'Buscar', icon: icons.search, variant: 'primary' },
    filter: { label: 'Filtros', icon: icons.filter, variant: 'secondary' },
    download: { label: 'Descargar', icon: icons.download, variant: 'secondary' },
    upload: { label: 'Subir foto', icon: icons.upload, variant: 'secondary' },
    share: { label: 'Compartir', icon: icons.share, variant: 'secondary' },
    call: { label: 'Llamar', icon: icons.call, variant: 'secondary' },
    whatsapp: { label: 'WhatsApp', icon: icons.whatsapp, variant: 'secondary' },
    approve: { label: 'Aprobar', icon: icons.confirm, variant: 'primary' },
    reject: { label: 'Rechazar', icon: icons.cancel, variant: 'danger-ghost' },
    logout: { label: 'Cerrar sesión', icon: icons.logout, variant: 'danger-ghost' },
    location: { label: 'Usar mi ubicación', icon: icons.locate, variant: 'secondary' },
    // cobro diario
    collect: { label: 'Cobrar', icon: icons.collect, variant: 'primary' },
    noPay: { label: 'No pagó', variant: 'danger-soft' },
    renew: { label: 'Renovar', icon: icons.renew, variant: 'secondary' },
    newLoan: { label: 'Nuevo crédito', icon: icons.add, variant: 'primary' },
    print: { label: 'Imprimir', icon: icons.printer, variant: 'secondary' },
    closeDay: { label: 'Cerrar mi día', icon: icons.send, variant: 'primary' },
    showQr: { label: 'Mostrar QR', icon: icons.qr, variant: 'soft' },
};

// Presets de los botones de ícono (discos). `label` es el nombre accesible y el tooltip.
export const iconButtonPresets = {
    close: { label: 'Cerrar', icon: icons.close, variant: 'muted' },
    cancel: { label: 'Cancelar', icon: icons.cancel, variant: 'danger-soft' },
    save: { label: 'Guardar', icon: icons.save, variant: 'primary' },
    delete: { label: 'Eliminar', icon: icons.delete, variant: 'danger-soft' },
    edit: { label: 'Editar', icon: icons.edit, variant: 'muted' },
    add: { label: 'Agregar', icon: icons.add, variant: 'primary' },
    back: { label: 'Volver', icon: icons.back, variant: 'card' },
    menu: { label: 'Menú', icon: icons.menu, variant: 'card' },
    more: { label: 'Más opciones', icon: icons.more, variant: 'ghost' },
    notifications: { label: 'Notificaciones', icon: icons.notifications, variant: 'card' },
    search: { label: 'Buscar', icon: icons.search, variant: 'card' },
    filter: { label: 'Filtros', icon: icons.filter, variant: 'muted' },
    call: { label: 'Llamar', icon: icons.call, variant: 'soft' },
    whatsapp: { label: 'Escribir por WhatsApp', icon: icons.whatsapp, variant: 'muted' },
    share: { label: 'Compartir', icon: icons.share, variant: 'muted' },
    copy: { label: 'Copiar', icon: icons.copy, variant: 'ghost' },
    locate: { label: 'Centrar en mi ubicación', icon: icons.locate, variant: 'floating' },
    navigate: { label: 'Abrir navegación', icon: icons.navigate, variant: 'floating' },
    refresh: { label: 'Actualizar', icon: icons.refresh, variant: 'muted' },
    swap: { label: 'Intercambiar', icon: icons.swap, variant: 'card' },
    camera: { label: 'Tomar foto', icon: icons.camera, variant: 'primary' },
    send: { label: 'Enviar', icon: icons.send, variant: 'primary' },
    info: { label: 'Más información', icon: icons.info, variant: 'ghost' },
    settings: { label: 'Ajustes', icon: icons.settings, variant: 'card' },
    qr: { label: 'Mostrar QR de pago', icon: icons.qr, variant: 'soft' },
    print: { label: 'Imprimir recibo', icon: icons.printer, variant: 'muted' },
    route: { label: 'Ver ruta en el mapa', icon: icons.route, variant: 'floating' },
};
```
