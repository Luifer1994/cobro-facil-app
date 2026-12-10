import { z } from 'zod'

// Mismas reglas que App\Support\DocumentNumber en el API.
const DOCUMENT_RULES = {
  NIT: { pattern: /^\d{6,10}-\d$/, message: 'Escribe el NIT con su dígito de verificación: 900123456-7' },
  CC: { pattern: /^\d{5,10}$/, message: 'La cédula lleva solo números (entre 5 y 10)' },
  CE: { pattern: /^[A-Z0-9]{3,15}$/, message: 'Letras y números, de 3 a 15' },
}

const business = {
  name: z.string().trim().min(1, 'El nombre del negocio es obligatorio').max(120, 'Máximo 120 caracteres'),
  document_type: z.enum(['NIT', 'CC', 'CE'], { error: 'Elige el tipo de documento' }),
  document_number: z.string().trim().min(1, 'El número de documento es obligatorio'),
  phone: z.string().regex(/^\d{10}$/, 'El celular tiene 10 dígitos'),
}

const validDocument = (values, ctx) => {
  const rule = DOCUMENT_RULES[values.document_type]
  if (rule && values.document_number && !rule.pattern.test(values.document_number)) {
    ctx.addIssue({ code: 'custom', path: ['document_number'], message: rule.message })
  }
}

/** Registrar: el negocio y su primer administrador. El correo es el del negocio y el acceso del administrador. */
export const createTenantSchema = z.object({
  ...business,
  admin_name: z.string().trim().min(1, 'El nombre del administrador es obligatorio'),
  email: z.string().trim().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
}).superRefine(validDocument)

/** Editar: el correo no cambia aquí (es el acceso del administrador). */
export const tenantSchema = z.object({
  ...business,
  is_active: z.boolean().default(true),
}).superRefine(validDocument)
