/** Qué dice cada puntaje de "Cómo paga" (lo calcula el API: GetPayHistoryClientService). */
export const PAY_SCORES = {
  A: { label: 'Paga muy bien', text: 'Casi siempre paga el día que toca.', tone: 'success' },
  B: { label: 'Paga bien', text: 'A veces se atrasa uno o dos días.', tone: 'success' },
  C: { label: 'Se atrasa seguido', text: 'Muchas cuotas llegan tarde: cóbrale con tiempo.', tone: 'warning' },
  D: { label: 'Mora frecuente', text: 'Debe cuotas vencidas o casi nunca paga a tiempo.', tone: 'danger' },
}

/** Encabezado del calendario de pagos (de lunes a domingo). */
export const WEEKDAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
