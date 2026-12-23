/**
 * Datos de contacto y versión de los documentos legales, en un solo lugar. Los usan los términos, la política de
 * privacidad y la página para eliminar la cuenta. Al cambiar un documento de fondo, sube `version` y `updatedAt`.
 * Los mismos textos se publican en la landing (cobro-facil-landing/src/legal): se cambian en los dos.
 */
const phone = import.meta.env.VITE_SUPPORT_WHATSAPP || '3117952897'
const digits = String(phone).replace(/\D/g, '').replace(/^57(?=\d{10}$)/, '')

export const LEGAL = {
  appName: 'Cobro Fácil',
  responsible: 'Cobro Fácil',
  location: 'Colombia',
  site: 'cobrofacil.co',
  whatsapp: digits,
  contact: `WhatsApp +57 ${digits.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')}`,
  version: '1.0',
  updatedAt: '23 de diciembre de 2026',
}
