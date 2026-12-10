export const CLIENT_COLUMNS = [
  { field: 'name', header: 'Cliente' },
  { field: 'documentLabel', header: 'Cédula', hideMd: true },
  { field: 'phoneLabel', header: 'Celular' },
  { field: 'status', header: 'Estado' },
  { field: 'actions', header: '', align: 'right' },
]

/** El API recibe `blocked` 1 o 0; "Todos" es null. */
export const CLIENT_STATUS_OPTIONS = [
  { label: 'Todos los estados', value: null },
  { label: 'Activos', value: 0 },
  { label: 'Bloqueados', value: 1 },
]

export const CLIENT_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  blocked: { label: 'Bloqueado', tone: 'danger' },
}

/** Las cuatro fotos opcionales: el campo que recibe el API (y su `{campo}_url`) y cómo se ve en la casilla. */
export const CLIENT_PHOTOS = [
  { field: 'photo', title: 'Cliente', icon: 'icon-[solar--user-linear]' },
  { field: 'document_photo', title: 'Cédula', icon: 'icon-[solar--card-linear]' },
  { field: 'house_photo', title: 'Casa', icon: 'icon-[solar--home-2-linear]' },
  { field: 'business_photo', title: 'Negocio', icon: 'icon-[solar--shop-linear]' },
]
