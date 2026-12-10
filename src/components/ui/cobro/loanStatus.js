// Un solo lugar para el texto y el tono de cada estado. Si cambia una palabra, cambia en toda la app.
export const loanStatus = {
    'al-dia': { label: 'Al día', tone: 'success' },
    atrasado: { label: 'Atrasado', tone: 'warning' },
    mora: { label: 'En mora', tone: 'danger' },
    pagado: { label: 'Pagado', tone: 'primary' },
    renovado: { label: 'Renovado', tone: 'accent' },
    incobrable: { label: 'Incobrable', tone: 'neutral' },
    'por-aprobar': { label: 'Por aprobar', tone: 'info' },
    rechazado: { label: 'Rechazado', tone: 'danger' },
    // cuotas
    pagada: { label: 'Pagada', tone: 'success' },
    vencida: { label: 'Vencida', tone: 'warning' },
    hoy: { label: 'Hoy', tone: 'accent' },
    abono: { label: 'Abono', tone: 'info' },
    pendiente: { label: 'Pendiente', tone: 'neutral' },
    'no-pago': { label: 'No pagó', tone: 'danger' },
};
