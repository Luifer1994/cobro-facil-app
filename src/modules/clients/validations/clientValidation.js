import { z } from 'zod'
import { documentMessage, isDocument, isPhone, phoneMessage } from '@/lib/country'

const MB = 1024 * 1024
const optionalText = (max) => z.string().trim().max(max, `Máximo ${max} caracteres`)
const optionalPhone = z.string().refine((value) => value === '' || isPhone(value), { error: () => phoneMessage() })
const photo = z.instanceof(File).refine((file) => file.size <= 6 * MB, 'La foto pesa más de 6 MB').nullable()

export const clientSchema = z.object({
  document_number: z.string().refine((value) => isDocument(value), { error: () => documentMessage() }),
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
