// Datos de muestra del catálogo (/design-system). Mismos datos que el prototipo del sistema de diseño.
export const CATALOG_TODAY = '2026-12-10'

export const CATALOG_TABS = [
  { value: 'brand', label: 'Marca' },
  { value: 'buttons', label: 'Botones' },
  { value: 'forms', label: 'Formularios' },
  { value: 'data', label: 'Datos' },
  { value: 'cobro', label: 'Cobro' },
  { value: 'lists', label: 'Listados' },
  { value: 'feedback', label: 'Avisos' },
  { value: 'overlays', label: 'Overlays' },
  { value: 'navigation', label: 'Navegación' },
  { value: 'map', label: 'Mapa' },
]

export const PAYMENT_METHODS = [
  { id: 'efectivo', label: 'Efectivo', short: '$', bg: '#2f7d4f', fg: '#fff' },
  { id: 'nequi', label: 'Nequi', short: 'N', bg: '#200020', fg: '#ff2d8c' },
  { id: 'bancolombia', label: 'Bancolombia', short: 'B', bg: '#fdda24', fg: '#111' },
]

export const RANGES = [
  { label: 'Hoy', value: 'hoy' },
  { label: 'Semana', value: 'semana' },
  { label: 'Mes', value: 'mes' },
]

export const COLLECTOR_OPTIONS = [
  { label: 'Jhon Mercado', value: 1 },
  { label: 'Yeimi Ospino', value: 2 },
  { label: 'Carlos Pérez', value: 3 },
]

export const ROUTE_OPTIONS = [
  { label: 'Ruta Centro', value: 'centro' },
  { label: 'Ruta Norte', value: 'norte' },
  { label: 'Ruta Las Flores', value: 'flores' },
]

export const OVERPAY_OPTIONS = [
  { label: 'Abonar a las siguientes cuotas', value: 'next', description: 'Lo que sobra adelanta cuotas.' },
  { label: 'Dejarlo como saldo a favor', value: 'credit', description: 'Se descuenta en el próximo cobro.' },
]

export const TIMELINE = [
  { title: 'Pago de $ 50.000', meta: 'Hoy · 8:42 a. m. · Efectivo', state: 'done' },
  { title: 'Cuota de hoy', meta: 'Vence a las 6:00 p. m.', state: 'current' },
  { title: 'Cuota 14', meta: 'Mañana', state: 'pending' },
]

export const PORTFOLIO = [
  { label: 'Al día', value: 31200000, count: 142, color: 'var(--chart-1)' },
  { label: 'Atrasado', value: 9800000, count: 31, color: 'var(--chart-2)' },
  { label: 'En mora', value: 7600000, count: 14, color: 'var(--chart-4)' },
]

export const WEEK_COLLECTION = [
  { label: 'Lun', value: 2.4 },
  { label: 'Mar', value: 2.9 },
  { label: 'Mié', value: 2.1 },
  { label: 'Jue', value: 3.4 },
  { label: 'Vie', value: 2.8 },
  { label: 'Sáb', value: 1.9 },
]

export const PROFIT = [
  { label: 'Jul', value: 3.1 },
  { label: 'Ago', value: 3.6 },
  { label: 'Sep', value: 3.3 },
  { label: 'Oct', value: 4.2 },
  { label: 'Nov', value: 4.6 },
  { label: 'Dic', value: 5.1 },
]

export const PAY_VISITS = Array.from({ length: 28 }, (_, index) => {
  const day = String(index + 1).padStart(2, '0')
  const state = index % 7 === 6 ? 'off' : [4, 11, 19].includes(index) ? 'missed' : [8, 16].includes(index) ? 'partial' : 'paid'
  return { date: `2026-11-${day}`, state }
})

export const FAQS = [
  { title: '¿Qué pasa si el cliente no paga?', content: 'Marca "No pagó" con el motivo. La cuota queda vencida y se cobra con la siguiente.' },
  { title: '¿Se cobra los domingos?', content: 'Lo decide cada negocio. Los festivos de Colombia se saltan solos.' },
]

export const BREADCRUMB = [{ label: 'Rutas', to: { name: 'dashboard' } }, { label: 'Ruta Centro' }]
export const STEPS = ['Cliente', 'Condiciones', 'Entrega']

export const RECEIPT = {
  business: 'Inversiones El Progreso',
  nit: '900.123.456-7',
  number: 'R-000482',
  date: '10 dic 2026 · 8:42 a. m.',
  client: 'Deimer Ospino',
  lines: [{ label: 'Cuota de hoy', value: 25000 }, { label: 'Abono', value: 25000 }],
  total: 50000,
  method: 'Efectivo',
  saldo: 375000,
  paid: 13,
  count: 24,
  collector: 'Jhon Mercado',
}

export const PLANS = [
  { id: 'basico', name: 'Básico', price: 49000, features: ['1 cobrador', 'Clientes ilimitados', 'Recibos por WhatsApp'] },
  { id: 'pro', name: 'Pro', price: 99000, recommended: true, features: ['5 cobradores', 'Mapa en vivo', 'Liquidación diaria'] },
]

export const SETTLEMENT = { base: 250000, cobrado: 448000, recargas: 0, prestado: 0, gastos: 14000 }

export const DATA_COLUMNS = [
  { field: 'name', header: 'Cliente' },
  { field: 'status', header: 'Estado' },
  { field: 'saldo', header: 'Saldo', align: 'right' },
]

export const DATA_ROWS = [
  { id: 1, name: 'Deimer Ospino', status: 'al-dia', saldo: 375000 },
  { id: 2, name: 'María Fernanda Ruiz', status: 'atrasado', saldo: 520000 },
  { id: 3, name: 'Carlos Andrés Pérez', status: 'mora', saldo: 180000 },
  { id: 4, name: 'Yeimi Mercado', status: 'pagado', saldo: 0 },
]

export const MAP_STOPS = [
  { id: 1, x: 455, y: 440, estado: 'al-dia', label: '1' },
  { id: 2, x: 505, y: 395, estado: 'mora', label: '2' },
  { id: 3, x: 560, y: 455, estado: 'atrasado', label: '3' },
]
export const MAP_ME = { x: 430, y: 470 }

export const KEY_VALUES = [
  { label: 'Prestado', value: '$ 500.000' },
  { label: 'Interés', value: '20 % · $ 100.000' },
  { label: 'Total', value: '$ 600.000', strong: true },
]
