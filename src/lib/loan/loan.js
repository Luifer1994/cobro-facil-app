/* Cobro Fácil · lógica de créditos (la misma del prototipo).
   - Interés simple sobre el monto: total = monto × (1 + tasa)
   - Cuotas iguales redondeadas; la última ajusta la diferencia
   - Fechas: se saltan los días sin cobro y los festivos del país del negocio (en Colombia, Ley Emiliani)
   - Pago: primero lo atrasado, luego la cuota de hoy y lo que sobre abona a las siguientes
   El backend (Laravel) repite este cálculo al guardar: el del celular es para mostrar y para trabajar sin señal. */
import { country } from '@/lib/country';

const pad = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const parse = s => { if (s instanceof Date) return new Date(s.getFullYear(), s.getMonth(), s.getDate()); const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const nextMonday = d => { const w = d.getDay(); return w === 1 ? d : addDays(d, (8 - w) % 7); };
const cache = {};
const official = {};
const NONE = new Map();
/** Guarda los festivos oficiales de un año del país del negocio (los trae el API de una fuente pública): [{ date: 'YYYY-MM-DD', name }]. */
function setHolidays(y, list) { official[`${country().code}-${y}`] = new Map(list.map(h => [h.date, h.name])); }
/**
 * Festivos del año en el país del negocio: Map 'YYYY-MM-DD' → nombre. Los oficiales; si aún no han llegado (sin señal),
 * en Colombia se calculan aquí y en los demás países no hay: el servidor arma las cuotas definitivas al subir el crédito.
 */
function festivos(y) {
  const known = official[`${country().code}-${y}`];
  if (known) return known;
  if (country().code !== 'CO') return NONE;
  if (cache[y]) return cache[y];
  const E = easter(y), M = new Map();
  const fix = (m, d, n) => M.set(key(new Date(y, m - 1, d)), n);
  const mon = (m, d, n) => M.set(key(nextMonday(new Date(y, m - 1, d))), n);
  const rel = (off, n, moveMonday) => { const d = addDays(E, off); M.set(key(moveMonday ? nextMonday(d) : d), n); };
  fix(1, 1, 'Año Nuevo'); mon(1, 6, 'Reyes Magos'); mon(3, 19, 'San José'); rel(-3, 'Jueves Santo'); rel(-2, 'Viernes Santo');
  fix(5, 1, 'Día del Trabajo'); rel(39, 'Ascensión', true); rel(60, 'Corpus Christi', true); rel(68, 'Sagrado Corazón', true);
  mon(6, 29, 'San Pedro y San Pablo'); if (y >= 2026) mon(7, 9, 'Virgen de Chiquinquirá'); /* Ley 2578 de 2026 */ fix(7, 20, 'Independencia'); fix(8, 7, 'Batalla de Boyacá'); mon(8, 15, 'Asunción de la Virgen');
  mon(10, 12, 'Día de la Raza'); mon(11, 1, 'Todos los Santos'); mon(11, 11, 'Independencia de Cartagena'); fix(12, 8, 'Inmaculada Concepción'); fix(12, 25, 'Navidad');
  return (cache[y] = M);
}
const holidayName = d => festivos(d.getFullYear()).get(key(d)) || null;
/** ¿Se cobra este día? offDays: días de la semana sin cobro (0 = domingo … 6 = sábado) */
function isWorkday(d, cfg) {
  if ((cfg.offDays || []).includes(d.getDay())) return false;
  if (cfg.skipHolidays !== false && holidayName(d)) return false;
  return true;
}
function nextWorkday(d, cfg) { let x = d; for (let i = 0; i < 60 && !isWorkday(x, cfg); i++) x = addDays(x, 1); return x; }

const FREQ = { diario: 'Diario', semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual', cada: 'Cada N días' };

/** Plan de cuotas de un crédito normal (interés fijo sobre el monto) */
function schedule(o) {
  const monto = Math.max(0, Math.round(+o.monto || 0));
  const tasa = Math.max(0, +o.tasa || 0) / 100;
  const n = Math.max(1, Math.round(+o.cuotas || 1));
  const red = +o.redondeo || 100;
  const total = Math.round(monto * (1 + tasa));
  const valor = Math.ceil(total / n / red) * red;
  const cfg = { offDays: o.offDays || [], skipHolidays: o.skipHolidays !== false };
  const inicio = parse(o.inicio || new Date());
  const freq = o.frecuencia || 'diario';
  const step = freq === 'semanal' ? 7 : freq === 'quincenal' ? 15 : freq === 'cada' ? Math.max(1, +o.cadaDias || 2) : 1;
  const out = []; let base = inicio; let acc = 0; const saltos = [];
  for (let i = 0; i < n; i++) {
    let target;
    if (freq === 'mensual') { target = new Date(inicio.getFullYear(), inicio.getMonth() + i + 1, Math.min(inicio.getDate(), 28)); }
    else if (i === 0 && o.primerCobro === 'mismo') target = inicio;
    else target = addDays(base, step);
    let f = target;
    while (!isWorkday(f, cfg)) { saltos.push({ fecha: key(f), motivo: holidayName(f) || 'Día sin cobro' }); f = addDays(f, 1); }
    const v = i === n - 1 ? total - acc : Math.min(valor, total - acc);
    out.push({ n: i + 1, fecha: key(f), valor: Math.max(0, v), pagado: 0 });
    acc += v; base = freq === 'diario' ? f : target;
  }
  const fin = out.length ? parse(out[out.length - 1].fecha) : inicio;
  const dias = Math.max(1, Math.round((fin - inicio) / 864e5));
  return { monto, tasa: tasa * 100, total, interes: total - monto, valorCuota: valor, cuotas: out, inicio: key(inicio), fin: key(fin), diasPlazo: dias,
    tasaMensual: +(tasa * 100 / dias * 30).toFixed(1), saltos: dedupe(saltos), frecuencia: freq };
}
const dedupe = a => { const s = new Set(); return a.filter(x => !s.has(x.fecha) && s.add(x.fecha)); };

/** Estado de un crédito a una fecha. moraDesde: cuotas vencidas para "En mora" (configuración del negocio). */
function status(cuotas, hoy, moraDesde = 3) {
  const h = key(parse(hoy)); let vencido = 0, vencidas = 0, cuotaHoy = 0, saldo = 0, pagado = 0, primeraVencida = null;
  for (const c of cuotas) {
    const debe = c.valor - c.pagado; saldo += debe; pagado += c.pagado;
    if (debe <= 0) continue;
    if (c.fecha < h) { vencido += debe; vencidas++; if (!primeraVencida) primeraVencida = c.fecha; }
    else if (c.fecha === h) cuotaHoy += debe;
  }
  const diasAtraso = primeraVencida ? Math.round((parse(h) - parse(primeraVencida)) / 864e5) : 0;
  const estado = saldo <= 0 ? 'pagado' : vencidas === 0 ? 'al-dia' : vencidas < Math.max(1, moraDesde) ? 'atrasado' : 'mora';
  return { vencido, vencidas, cuotaHoy, aCobrarHoy: vencido + cuotaHoy, saldo, pagado, diasAtraso, estado };
}

/**
 * Reparte un pago: atrasadas y la de hoy (de la más vieja a la más nueva) y lo que sobra según `modo`:
 * 'next' a las siguientes, 'last' a las últimas. No modifica el arreglo recibido. Igual que App\Support\PaymentAllocator.
 */
function apply(cuotas, monto, hoy, modo = 'next') {
  const h = key(parse(hoy)); let resto = Math.round(+monto || 0); const det = []; const next = cuotas.map(c => ({ ...c }));
  const pendientes = next.filter(c => c.valor - c.pagado > 0).sort((a, b) => a.n - b.n);
  const luego = pendientes.filter(c => c.fecha > h);
  for (const c of [...pendientes.filter(c => c.fecha <= h), ...(modo === 'last' ? luego.reverse() : luego)]) {
    if (resto <= 0) break;
    const debe = c.valor - c.pagado;
    const a = Math.min(debe, resto); c.pagado += a; resto -= a;
    det.push({ n: c.n, fecha: c.fecha, aplica: a, completa: c.pagado >= c.valor, tipo: c.fecha < h ? 'atrasada' : c.fecha === h ? 'hoy' : 'adelanto' });
  }
  return { cuotas: next, detalle: det, sobrante: resto };
}

const ESTADO = { 'al-dia': ['Al día', 'ok'], atrasado: ['Atrasado', 'late'], mora: ['En mora', 'mora'], pagado: ['Pagado', 'brand'] };

/**
 * Cargos que se descuentan de lo que se entrega (seguro, papelería…); el cliente debe el monto completo.
 * percent: porcentaje del monto redondeado al peso · fixed: valor fijo. Mismo cálculo que App\Support\LoanCharges del API.
 */
function loanCharges(list, monto) {
  return (list || []).map((c) => {
    const value = Math.max(0, +c.value || 0);
    const amount = c.type === 'percent' ? Math.round((+monto || 0) * value / 100) : Math.round(value);
    return { name: String(c.name || '').trim(), type: c.type, value, amount };
  }).filter((c) => c.amount > 0 && c.name);
}

export { loanCharges, festivos, setHolidays, holidayName, isWorkday, nextWorkday, schedule, status, apply, key as dateKey, parse as parseDate, addDays, FREQ, ESTADO };
