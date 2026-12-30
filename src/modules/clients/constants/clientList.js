import { capitalize, documentName } from '@/lib/country'

export const CLIENT_COLUMNS = [
  { field: 'name', header: 'Cliente' },
  { field: 'score', header: 'Cómo paga' },
  // El encabezado lo pone la lista: cédula, DNI, CPF… según el país.
  { field: 'documentLabel', header: 'Documento', hideMd: true },
  { field: 'phoneLabel', header: 'Celular' },
  { field: 'status', header: 'Estado' },
]

/** El API recibe `blocked` 1 o 0; "Todos" es null. */
export const CLIENT_STATUS_OPTIONS = [
  { label: 'Todos los estados', value: null },
  { label: 'Activos', value: 0 },
  { label: 'Bloqueados', value: 1 },
]

/** Puntaje de cómo paga (lo calcula el API). `new`: aún no le vence ninguna cuota. */
export const CLIENT_SCORE_OPTIONS = [
  { label: 'Todos los puntajes', value: null },
  { label: 'A · paga muy bien', value: 'A' },
  { label: 'B · paga bien', value: 'B' },
  { label: 'C · se atrasa', value: 'C' },
  { label: 'D · mora frecuente', value: 'D' },
  { label: 'Nuevos, sin puntaje', value: 'new' },
]

export const CLIENT_STATUS = {
  active: { label: 'Activo', tone: 'success' },
  blocked: { label: 'Bloqueado', tone: 'danger' },
}

/** Las cuatro fotos opcionales: el campo que recibe el API (y su `{campo}_url`) y cómo se ve en la casilla. */
export const CLIENT_PHOTOS = [
  { field: 'photo', title: 'Cliente', icon: 'icon-[solar--user-linear]' },
  { field: 'document_photo', title: 'Documento', icon: 'icon-[solar--card-linear]' },
  { field: 'house_photo', title: 'Casa', icon: 'icon-[solar--home-2-linear]' },
  { field: 'business_photo', title: 'Negocio', icon: 'icon-[solar--shop-linear]' },
]

/** La del documento se llama como en el país: "Cédula", "DNI", "CPF". */
export const clientPhotoTitle = ({ field, title }) => (field === 'document_photo' ? capitalize(documentName()) : title)
