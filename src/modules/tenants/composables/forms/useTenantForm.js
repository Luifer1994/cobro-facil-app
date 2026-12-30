import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetTenantById } from '@/modules/tenants/composables/queries'
import { useCreateTenant, useUpdateTenant } from '@/modules/tenants/composables/mutations'
import { createTenantSchema, tenantSchema } from '@/modules/tenants/validations'
import { tenantDocumentTypes } from '@/modules/tenants/constants'
import { useZodForm } from '@/lib/validation'
import { COUNTRY_OPTIONS, countryOf, currencyOptions, DEFAULT_COUNTRY, holidaysWord, timezoneOptions } from '@/lib/country'
import { normalizeDocument, normalizePhone, shortDate } from '@/lib/format'
import { useBackNavigation } from '@/composables/navigation'
import { useConfirmDialog } from '@/composables/feedback'

/** Lo que trae un país al elegirlo: su moneda, su hora y con qué se registra un negocio. */
const countryDefaults = (code) => {
  const place = countryOf(code)
  return { country: place.code, currency: place.currency, timezone: place.timezones[0].id, document_type: place.business[0].type }
}

const emptyTenant = () => ({
  name: '',
  ...countryDefaults(DEFAULT_COUNTRY),
  document_number: '',
  phone: '',
  admin_name: '',
  email: '',
  password: '',
  is_active: true,
})

/**
 * Registrar negocio (datos, documento, celular y su primer administrador) o editarlo.
 * El correo es uno solo: el del negocio y el acceso de su administrador; al editar no cambia.
 * El país decide la moneda, el indicativo, los documentos y los festivos; no se cambia si el negocio ya empezó (lo revisa el API).
 * Suspender pide confirmación: deja sin acceso a todo su equipo.
 */
export const useTenantForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const { confirm } = useConfirmDialog()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { tenant, isLoading } = useGetTenantById(id)
  const { create, isPending: creating, errors: createErrors } = useCreateTenant()
  const { update, isPending: updating, errors: updateErrors } = useUpdateTenant()
  const form = useZodForm(computed(() => (editing.value ? tenantSchema : createTenantSchema)), emptyTenant)

  watch(tenant, (value) => {
    if (!value) return
    form.reset({
      ...emptyTenant(),
      name: value.name,
      ...countryDefaults(value.country),
      ...(value.currency && { currency: value.currency }),
      ...(value.timezone && { timezone: value.timezone }),
      ...(value.document_type && { document_type: value.document_type }),
      document_number: value.document_number ?? '',
      phone: value.phone ?? '',
      is_active: value.is_active,
    })
  }, { immediate: true })
  const place = computed(() => countryOf(form.values.value.country, form.values.value.currency))
  const chooseCountry = (code) => {
    if (code === form.values.value.country) return
    Object.assign(form.values.value, countryDefaults(code))
    form.values.value.document_number = ''
    form.values.value.phone = normalizePhone(form.values.value.phone, place.value)
  }
  const chooseDocumentType = (type) => {
    form.values.value.document_type = type
    form.values.value.document_number = normalizeDocument(form.values.value.document_number, type, place.value)
  }
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })

  const details = computed(() => {
    if (!tenant.value) return 'El identificador se arma solo con el nombre.'
    const users = tenant.value.users_count === 1 ? '1 usuario' : `${tenant.value.users_count ?? 0} usuarios`
    return `${tenant.value.slug} · ${users} · desde el ${shortDate(tenant.value.created_at)}`
  })

  const confirmSuspend = (name) => confirm({
    header: `¿Suspender ${name}?`,
    message: 'Nadie de este negocio podrá iniciar sesión hasta que lo vuelvas a activar. Sus datos no se borran.',
    acceptLabel: 'Suspender',
    danger: true,
  })

  const save = () => form.submit(async (values) => {
    if (!editing.value) return create(values)
    if (tenant.value?.is_active && !values.is_active && !(await confirmSuspend(values.name))) return
    const { name, country, currency, timezone, document_type, document_number, phone, is_active } = values
    update({ id: id.value, name, country, currency, timezone, document_type, document_number, phone, is_active })
  })

  return {
    editing,
    loading: computed(() => editing.value && isLoading.value),
    title: computed(() => (editing.value ? 'Editar negocio' : 'Registrar negocio')),
    description: computed(() => (editing.value
      ? 'Cambia el nombre o suspende el acceso de todo el negocio.'
      : 'Se crea su base de datos y el primer administrador, que luego agrega a su equipo.')),
    details,
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Registrar negocio')),
    name: field('name'),
    country: computed({ get: () => form.values.value.country, set: chooseCountry }),
    countryOptions: COUNTRY_OPTIONS,
    place,
    currency: field('currency'),
    currencies: computed(() => currencyOptions(place.value)),
    timezone: field('timezone'),
    timezones: computed(() => timezoneOptions(place.value)),
    countryHint: computed(() => `Trabaja en ${place.value.money.name} (${place.value.money.symbol}), con indicativo +${place.value.dial} y los ${holidaysWord(place.value)} de ${place.value.name}. Se elige antes de empezar: con clientes o movimientos ya no cambia.`),
    documentType: computed({ get: () => form.values.value.document_type, set: chooseDocumentType }),
    documentNumber: field('document_number'),
    phone: field('phone'),
    documentTypes: computed(() => tenantDocumentTypes(place.value)),
    accessEmail: computed(() => tenant.value?.email ?? ''),
    adminName: field('admin_name'),
    email: field('email'),
    password: field('password'),
    isActive: field('is_active'),
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
