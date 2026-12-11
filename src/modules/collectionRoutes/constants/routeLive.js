/** Cómo va cada cliente de hoy en el mapa "En vivo": color del punto, marca y etiqueta de la leyenda. */
export const DAY_STOP_STATUS = {
  paid: { label: 'Pagaron', color: '--primary', mark: '✓', tone: 'success' },
  no_pay: { label: 'No pagaron', color: '--danger', mark: '!', tone: 'danger' },
  pending: { label: 'Pendientes', color: '--warning', mark: '', tone: 'warning' },
}
