/** Lo que empieza por estos prefijos va a /api/ sin negocio. El resto va a /api/tenant/. */
const CENTRAL_PREFIXES = ['auth/', 'tenants/']
export const isCentralUrl = (url = '') => CENTRAL_PREFIXES.some((prefix) => String(url).startsWith(prefix))
