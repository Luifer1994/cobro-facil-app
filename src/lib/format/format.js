import { country, countryOf, documentSpec } from '@/lib/country';

// Formatos en español. La plata, los celulares y los documentos salen del país del negocio (@/lib/country); en Colombia,
// "$ 12.500", "300 456 7890" y "1.083.456.789". Cifras siempre con tabular-nums en la UI.

const formatters = new Map();
const decimalFormat = (locale, decimals) => {
    const key = `${locale}:${decimals}`;
    if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
    return formatters.get(key);
};
/** Signo decimal como se escribe en el país: 1,5 en Colombia · 1.5 en México. */
const decimalText = (text) => (country().money.locale === 'es-MX' ? text : text.replace('.', ','));

/** "$ 12.500" con espacio fijo. `n` viene en la unidad guardada (centavos donde se usan): 1250 → "$ 12.50" en Ecuador. */
export const money = (n, c = country()) => {
    const { symbol, units, decimals, locale } = c.money;
    const value = Math.sign(n ?? 0) * Math.round(Math.abs(n ?? 0));
    const amount = decimalFormat(locale, value % units ? decimals : 0).format(Math.abs(value) / units);
    return `${value < 0 ? '-' : ''}${symbol}\u00a0${amount}`;
};

/** $48,2 M · $3,1 MM (forma corta para tarjetas pequeñas) */
export const moneyShort = (n) => {
    const { symbol, units } = country().money;
    const value = (n ?? 0) / units;
    const v = Math.abs(value);
    if (v >= 1e9) return `${symbol}${decimalText((value / 1e9).toFixed(1))} MM`;
    if (v >= 1e6) return `${symbol}${decimalText((value / 1e6).toFixed(1).replace('.0', ''))} M`;
    // En una tarjeta pequeña los centavos de una cifra grande no caben ni importan.
    return money(units > 1 && v >= 1e4 ? Math.round(value) * units : n);
};

/** +10,5% */
export const pct = (n) => `${n > 0 ? '+' : ''}${decimalText((n ?? 0).toFixed(1))}%`;

/** 650 → "650 m" · 1830 → "1,8 km" */
export const distance = (meters) =>
    meters == null || Number.isNaN(meters) ? '' : meters < 1000 ? `${Math.round(meters)} m` : `${decimalText((meters / 1000).toFixed(1).replace('.0', ''))} km`;

/** 185 s → "3 min" */
export const eta = (seconds) => `${Math.max(1, Math.round((seconds ?? 0) / 60))} min`;

/** 42 → "0:42" */
export const clock = (seconds) => {
    const s = Math.max(0, Math.floor(seconds ?? 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** "10:42 a. m." */
export const time = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });

/** "19 sep 2026" */
export const shortDate = (iso) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');

/** "Sábado, 3 de octubre de 2026" */
export const longDate = (date = new Date()) => {
    const text = new Date(date).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return text.charAt(0).toUpperCase() + text.slice(1);
};

/** "Hoy", "Ayer" o fecha corta (agrupar historiales). */
export const dayLabel = (iso) => {
    const d = new Date(iso);
    const today = new Date();
    const diff = Math.round((new Date(today.toDateString()) - new Date(d.toDateString())) / 86400000);
    if (diff === 0) return 'Hoy';
    if (diff === 1) return 'Ayer';
    return shortDate(iso);
};

/** "Luis Fernando Almendrales" → "LF" */
export const initials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0] ?? '')
        .join('')
        .toUpperCase();

/** "qwe 12f" → "QWE12F" */
/** "qwe12f" → "QWE 12F" (tres letras, espacio, el resto) */
export const plate = (value = '') => value.replace(/\s+/g, '').toUpperCase().replace(/^([A-Z]{3})(\w+)$/, '$1 $2');

const phoneGroups = (value, c) => {
    // El primer grupo es fijo; si el número es más corto (Brasil: 10 u 11) lo pierde el del medio.
    const sizes = [...c.group];
    const spare = sizes.reduce((sum, size) => sum + size, 0) - value.length;
    if (c.phone.includes(value.length) && spare > 0) sizes[1] -= spare;
    const parts = [];
    let rest = value;
    for (const size of sizes) { if (rest) parts.push(rest.slice(0, size)); rest = rest.slice(size); }
    return parts.concat(rest || []).join(' ');
};

/** "3004567890" → "300 456 7890". Sin indicativo; lo que no es un celular completo queda en dígitos. */
export const phone = (value = '', c = country()) => {
    const number = digits(value);
    return c.phone.includes(number.length) ? phoneGroups(number, c) : number;
};

/** Mientras se escribe: "3004" → "300 4". */
export const phoneTyping = (value, c = country()) => phoneGroups(digits(value), c);

/** Como se guarda: solo los dígitos nacionales, aunque se pegue con indicativo ("+593 99 123 4567") o con el 0 de adelante. */
export const normalizePhone = (value, c = country()) => {
    const max = Math.max(...c.phone);
    const min = Math.min(...c.phone);
    let number = digits(value);
    const international = c.dial + c.mobile;
    for (const prefix of [international, c.dial]) {
        if (number.length > max && number.startsWith(prefix) && number.length - prefix.length >= min) { number = number.slice(prefix.length); break; }
    }
    if (c.code !== 'CO') number = number.replace(/^0+/, '');
    return number.slice(0, max);
};

/** "+57 300 456 7890" */
export const phoneInternational = (value, c = country()) => `+${c.dial} ${phone(value, c)}`;

const internationalDigits = (value, c) => `${c.dial}${c.mobile}${digits(value).slice(-Math.max(...c.phone))}`;

/** "3004567890" → "tel:+573004567890" */
export const telHref = (value, c = country()) => `tel:+${internationalDigits(value, c)}`;

/** Enlace de WhatsApp con el indicativo del país y mensaje opcional. */
export const whatsappHref = (value, message = '', c = country()) =>
    `https://wa.me/${internationalDigits(value, c)}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/** El de Cobro Fácil (soporte y registro): es de Colombia, sin importar el país del negocio. */
export const OPERATOR_COUNTRY = countryOf('CO');

/** Solo dígitos. "300 456-7890" → "3004567890" */
export const digits = (value) => String(value ?? '').replace(/\D/g, '');

const thousands = (value) => value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** El documento de una persona (sin `type`) o de un negocio (`type`: NIT, RUC, RFC…) en Colombia, con sus puntos. */
const colombian = {
    clean: (raw, type) => {
        if (!type || type === 'CC') return digits(raw).slice(0, 10);
        if (type === 'NIT') {
            const [base = '', ...rest] = raw.replace(/[^\d-]/g, '').split('-');
            const dv = rest.join('').slice(0, 1);
            return rest.length ? `${base.slice(0, 10)}-${dv}` : base.slice(0, 10);
        }
        return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    },
    text: (clean, type) => {
        if (!type || type === 'CC') return thousands(clean);
        if (type === 'NIT') {
            const [base, dv] = clean.split('-');
            return dv === undefined ? thousands(base) : `${thousands(base)}-${dv}`;
        }
        return clean;
    },
};

/**
 * Documento como se guarda: sin puntos ni espacios y en mayúsculas. En Colombia la cédula son solo dígitos ("1083456789")
 * y el NIT lleva su dígito de verificación tras el guion ("900123456-7").
 */
export const normalizeDocument = (value, type = '', c = country()) => {
    const raw = String(value ?? '');
    if (c.code === 'CO') return colombian.clean(raw, type);
    const spec = documentSpec(type, c);
    if (spec.numeric) return digits(raw).slice(0, 20);
    return raw.toUpperCase().replace(spec.dash ? /[^A-Z0-9-]/g : /[^A-Z0-9Ñ&]/g, '').slice(0, 20);
};

/** Documento legible: cédula "1.083.456.789", NIT "900.123.456-7", CPF "123.456.789-09"; lo que no tiene formato, tal cual. */
export const documentNumber = (value, type = '', c = country()) => {
    const clean = normalizeDocument(value, type, c);
    if (c.code === 'CO') return colombian.text(clean, type);
    const { format } = documentSpec(type, c);
    return format ? clean.replace(new RegExp(format[0]), format[1]) : clean;
};

/** "NIT 900.123.456-7" (tipo + número), o '' si no hay documento. */
export const documentLabel = (type, value, c = country()) => (value ? `${type} ${documentNumber(value, type, c)}` : '');

/** El documento de un cliente en una línea: "CC 1.083.456.789", "DNI 45678912". */
export const personDocument = (value, c = country()) => `${c.document.short} ${documentNumber(value, '', c)}`;

/** 1250000 → "1.250.000" (sin decimales) */
export const number = (n) => decimalFormat(country().money.locale, 0).format(n ?? 0);

/** "hace 3 min", "hace 2 h", o la fecha corta si pasó más de un día. */
export const relative = (iso) => {
    const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'ahora';
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    return shortDate(iso);
};
