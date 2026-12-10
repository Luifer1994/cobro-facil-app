// Formatos es-CO. Cifras siempre con tabular-nums en la UI.

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

/** $421.527.450 */
export const money = (n) => cop.format(n ?? 0).replace(/\s/g, '\u00a0'); // "$ 12.500" con espacio fijo

/** $48,2 M · $3,1 MM (forma corta para tarjetas pequeñas) */
export const moneyShort = (n) => {
    const v = Math.abs(n ?? 0);
    if (v >= 1e9) return `$${(n / 1e9).toFixed(1).replace('.', ',')} MM`;
    if (v >= 1e6) return `$${(n / 1e6).toFixed(1).replace('.', ',').replace(',0', '')} M`;
    return money(n);
};

/** +10,5% */
export const pct = (n) => `${n > 0 ? '+' : ''}${(n ?? 0).toFixed(1).replace('.', ',')}%`;

/** 650 → "650 m" · 1830 → "1,8 km" */
export const distance = (meters) =>
    meters == null || Number.isNaN(meters) ? '' : meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1).replace('.', ',').replace(',0', '')} km`;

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

/** "3004567890" → "+57 300 456 7890" */
export const phone = (value = '') => String(value).replace(/\D/g, '').replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');

/** "3004567890" → "tel:+573004567890" */
export const telHref = (phone) => `tel:+57${String(phone ?? '').replace(/\D/g, '').slice(-10)}`;

/** Enlace de WhatsApp con indicativo +57 y mensaje opcional. */
export const whatsappHref = (phone, message = '') =>
    `https://wa.me/57${String(phone ?? '').replace(/\D/g, '').slice(-10)}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/** Solo dígitos. "300 456-7890" → "3004567890" */
export const digits = (value) => String(value ?? '').replace(/\D/g, '');

const thousands = (value) => value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Documento como se guarda: CC solo dígitos ("1083456789"); NIT dígitos y su dígito de
 * verificación tras el guion ("900123456-7"); CE, PA o PPT en mayúsculas sin espacios.
 */
export const normalizeDocument = (value, type = 'CC') => {
    const raw = String(value ?? '');
    if (type === 'CC') return digits(raw).slice(0, 10);
    if (type === 'NIT') {
        const [base = '', ...rest] = raw.replace(/[^\d-]/g, '').split('-');
        const dv = rest.join('').slice(0, 1);
        return rest.length ? `${base.slice(0, 10)}-${dv}` : base.slice(0, 10);
    }
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
};

/** Documento legible: CC "1.083.456.789", NIT "900.123.456-7", el resto tal cual. */
export const documentNumber = (value, type = 'CC') => {
    const clean = normalizeDocument(value, type);
    if (type === 'CC') return thousands(clean);
    if (type === 'NIT') {
        const [base, dv] = clean.split('-');
        return dv === undefined ? thousands(base) : `${thousands(base)}-${dv}`;
    }
    return clean;
};

/** "NIT 900.123.456-7" (tipo + número), o '' si no hay documento. */
export const documentLabel = (type, value) => (value ? `${type} ${documentNumber(value, type)}` : '');

const integer = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
/** 1250000 → "1.250.000" (sin decimales, como se usa en Colombia) */
export const number = (n) => integer.format(n ?? 0);

/** "hace 3 min", "hace 2 h", o la fecha corta si pasó más de un día. */
export const relative = (iso) => {
    const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'ahora';
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    return shortDate(iso);
};
