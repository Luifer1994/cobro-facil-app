import { z } from 'zod'
import { countryOf, documentSpec, isDocument, isPhone, phoneMessage } from '@/lib/country'

const business = {
  name: z.string().trim().min(1, 'El nombre del negocio es obligatorio').max(120, 'Máximo 120 caracteres'),
  country: z.string().min(1, 'Elige el país'),
  currency: z.string().min(1, 'Elige la moneda'),
  timezone: z.string().min(1, 'Elige la zona horaria'),
  document_type: z.string().min(1, 'Elige el tipo de documento'),
  document_number: z.string().trim().min(1, 'El número de documento es obligatorio'),
  phone: z.string(),
}

/** El celular y el documento, con las reglas del país elegido (las mismas de App\Support\Country en el API). */
const byCountry = (values, ctx) => {
  const place = countryOf(values.country)
  if (!isPhone(values.phone, place)) ctx.addIssue({ code: 'custom', path: ['phone'], message: phoneMessage(place) })
  if (values.document_number && !isDocument(values.document_number, values.document_type, place)) {
    const spec = documentSpec(values.document_type, place)
    ctx.addIssue({ code: 'custom', path: ['document_number'], message: `${spec.label} lleva ${spec.rule}` })
  }
}

/** Registrar: el negocio y su primer administrador. El correo es el del negocio y el acceso del administrador. */
export const createTenantSchema = z.object({
  ...business,
  admin_name: z.string().trim().min(1, 'El nombre del administrador es obligatorio'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
}).superRefine(byCountry)

/** Editar: el correo no cambia aquí (es el acceso del administrador). */
export const tenantSchema = z.object({
  ...business,
  is_active: z.boolean().default(true),
}).superRefine(byCountry)
