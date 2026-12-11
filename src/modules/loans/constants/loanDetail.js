/** Cómo va cada cuota en el plan de pagos y al tocarla. */
export const INSTALLMENT_STATES = {
  paid: { label: 'Pagada', tone: 'success' },
  late: { label: 'Vencida', tone: 'danger' },
  today: { label: 'Hoy', tone: 'accent' },
  partial: { label: 'Abonada', tone: 'warning' },
  pending: { label: 'Por pagar', tone: 'neutral' },
}
