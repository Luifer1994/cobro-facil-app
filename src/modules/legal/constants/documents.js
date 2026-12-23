import { deleteAccount, privacy, terms } from '@/modules/legal/content'

/**
 * Documentos legales por clave. Son públicos: Google Play y App Store piden la URL de la política de privacidad y de la
 * eliminación de cuenta, y deben abrirse sin sesión. `route` es el nombre de la ruta.
 */
export const LEGAL_DOCUMENTS = {
  terms: { key: 'terms', path: '/legal/terms', route: 'legal-terms', content: terms },
  privacy: { key: 'privacy', path: '/legal/privacy', route: 'legal-privacy', content: privacy },
  'delete-account': { key: 'delete-account', path: '/legal/delete-account', route: 'legal-delete-account', content: deleteAccount },
}
