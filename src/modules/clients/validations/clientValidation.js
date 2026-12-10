import { z } from 'zod'

const MB = 1024 * 1024
const optionalText = (max) => z.string().trim().max(max, `Máximo ${max} caracteres`)
const optionalPhone = z.string().regex(/^\d{10}$/, 'El celular debe tener 10 dígitos').or(z.literal(''))
const photo = z.instanceof(File).refine((file) => file.size <= 6 * MB, 'La foto pesa más de 6 MB').nullable()

export const clientSchema = z.object({
  document_number: z.string().regex(/^\d{5,10}$/, 'La cédula lleva solo números (entre 5 y 10)'),
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(120, 'Máximo 120 caracteres'),
  phone: optionalPhone,
  occupation: optionalText(80),
  address: optionalText(160),
  neighborhood: optionalText(80),
  reference_name: optionalText(120),
  reference_phone: optionalPhone,
  location: z.object({ lat: z.number(), lng: z.number(), accuracy: z.number().nullable() }).nullable(),
  photo,
  document_photo: photo,
  house_photo: photo,
  business_photo: photo,
  remove_photo: z.boolean(),
  remove_document_photo: z.boolean(),
  remove_house_photo: z.boolean(),
  remove_business_photo: z.boolean(),
  is_blocked: z.boolean(),
})
