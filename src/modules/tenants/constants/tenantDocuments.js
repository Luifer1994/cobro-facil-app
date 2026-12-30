/** Con qué documento se registra un negocio en su país (NIT en Colombia, RUC en Perú…). Salen de lib/country, como en el API. */
export const tenantDocumentTypes = (place) => place.business.map(({ type, label }) => ({ label, value: type }))
