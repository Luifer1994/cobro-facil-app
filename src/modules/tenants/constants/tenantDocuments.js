// Con qué documento se registra un negocio. Mismos valores que App\Support\DocumentNumber::TYPES.
export const TENANT_DOCUMENT_TYPES = [
  { label: 'NIT', value: 'NIT' },
  { label: 'Cédula (CC)', value: 'CC' },
  { label: 'Cédula de extranjería (CE)', value: 'CE' },
]

export const DEFAULT_TENANT_DOCUMENT_TYPE = 'NIT'
