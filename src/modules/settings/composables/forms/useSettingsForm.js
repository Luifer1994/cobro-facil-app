import { computed, nextTick, ref, watch } from 'vue'
import { useGetHolidays, useGetSettings } from '@/modules/settings/composables/queries'
import { useUpdateSettings } from '@/modules/settings/composables/mutations'
import { settingSchema } from '@/modules/settings/validations'
import { FREQUENCY_OPTIONS, MAX_INTEREST_OPTIONS, overpaymentOptions, roundingOptions } from '@/modules/settings/constants'
import { LOAN_CHARGE_TYPES, MAX_LOAN_CHARGES } from '@/modules/loans/constants'
import { useEditableList } from '@/composables/data'
import { useZodForm } from '@/lib/validation'
import { addDays, festivos, loanCharges } from '@/lib/loan'
import { country } from '@/lib/country'
import { money } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const emptySettings = () => ({
  interest_options: [10, 15, 20, 25],
  default_interest: 20,
  collectors_can_change_interest: true,
  show_monthly_rate: false,
  off_days: [0],
  skip_holidays: true,
  frequencies: ['diario', 'semanal', 'quincenal', 'mensual'],
  rounding: country().money.rounding,
  overpayment_mode: 'next',
  overdue_after: 3,
  late_fee: null,
  geofence_alert: true,
  geofence_meters: 300,
  live_tracking: true,
  route_starts_at: '06:00',
  route_ends_at: '19:00',
  void_requires_approval: true,
  offline_mode: true,
  whatsapp_reminders: false,
  loan_charges: [],
})

// El API guarda la hora como "HH:MM"; AppTimePicker trabaja con Date.
const toDate = (value) => {
  const [hours, minutes] = String(value || '00:00').split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}
const toTime = (date) => (date instanceof Date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : '')

// Usa `festivos`: los oficiales del API cuando ya llegaron, si no los calculados en el celular.
const upcomingHolidays = (count = 3) => {
  const today = new Date()
  const result = []
  for (let day = 0; day < 400 && result.length < count; day++) {
    const date = addDays(today, day)
    const year = date.getFullYear()
    const key = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const name = festivos(year).get(key)
    if (name) result.push(`${date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '')} · ${name}`)
  }
  return result
}

/** Reglas del negocio: carga, edita en un solo formulario y guarda. Sin `settings-update` queda de solo lectura. */
export const useSettingsForm = () => {
  const { settings, isLoading } = useGetSettings()
  const { holidays: officialHolidays } = useGetHolidays()
  const { update, isPending, errors } = useUpdateSettings()
  const form = useZodForm(settingSchema, emptySettings)
  const newInterest = ref(null)

  watch(settings, (value) => { if (value) form.reset({ ...emptySettings(), ...value }) }, { immediate: true })
  watch(errors, (value) => { form.apiErrors.value = { ...value } }, { deep: true })

  const field = (key) => computed({
    get: () => form.values.value[key],
    set: (value) => { form.values.value[key] = value },
  })
  const timeField = (key) => computed({
    get: () => toDate(form.values.value[key]),
    set: (value) => { form.values.value[key] = toTime(value) },
  })

  const interestOptions = computed(() => form.values.value.interest_options)

  const addInterest = () => {
    const value = Number(newInterest.value)
    if (!Number.isFinite(value) || value <= 0 || value > 100) return
    if (!interestOptions.value.includes(value) && interestOptions.value.length < MAX_INTEREST_OPTIONS) {
      form.values.value.interest_options = [...interestOptions.value, value].sort((a, b) => a - b)
    }
    // En el mismo tick el campo pasaría de vacío a vacío y no se repintaría el número escrito.
    nextTick(() => { newInterest.value = null })
  }

  const removeInterest = (value) => {
    if (interestOptions.value.length <= 1) return
    form.values.value.interest_options = interestOptions.value.filter((item) => item !== value)
    if (form.values.value.default_interest === value) form.values.value.default_interest = form.values.value.interest_options[0]
  }

  const charges = field('loan_charges')
  const chargeList = useEditableList(charges)

  const save = () => form.submit((values) => update(values))

  return {
    loading: isLoading,
    canEdit: computed(() => validatePermissions('settings-update')),
    interestOptions,
    defaultInterest: field('default_interest'),
    newInterest,
    canAddInterest: computed(() => interestOptions.value.length < MAX_INTEREST_OPTIONS),
    addInterest,
    removeInterest,
    collectorsCanChangeInterest: field('collectors_can_change_interest'),
    showMonthlyRate: field('show_monthly_rate'),
    offDays: field('off_days'),
    skipHolidays: field('skip_holidays'),
    // Depende de la lista para recalcularse cuando llegan los oficiales.
    holidays: computed(() => officialHolidays.value && upcomingHolidays()),
    frequencies: field('frequencies'),
    rounding: field('rounding'),
    overpaymentMode: field('overpayment_mode'),
    overdueAfter: field('overdue_after'),
    lateFee: field('late_fee'),
    geofenceAlert: field('geofence_alert'),
    geofenceMeters: field('geofence_meters'),
    liveTracking: field('live_tracking'),
    routeStartsAt: timeField('route_starts_at'),
    routeEndsAt: timeField('route_ends_at'),
    voidRequiresApproval: field('void_requires_approval'),
    offlineMode: field('offline_mode'),
    whatsappReminders: field('whatsapp_reminders'),
    frequencyOptions: FREQUENCY_OPTIONS,
    roundingOptions: computed(roundingOptions),
    overpaymentOptions: computed(overpaymentOptions),
    chargeItems: computed(() => charges.value.map((charge) => ({
      ...charge,
      amountLabel: charge.value ? `En ${money(country().money.sample)}: ${money(loanCharges([charge], country().money.sample)[0]?.amount ?? 0)}` : '',
    }))),
    chargeTypeOptions: LOAN_CHARGE_TYPES,
    canAddCharge: computed(() => charges.value.length < MAX_LOAN_CHARGES),
    chargesError: computed(() => form.groupError('loan_charges') || ''),
    addCharge: () => chargeList.add({ name: '', type: 'percent', value: null }),
    removeCharge: chargeList.remove,
    updateCharge: chargeList.update,
    roundingHint: computed(() => {
      const unit = form.values.value.rounding || country().money.rounding
      const total = country().money.sample * 1.2
      const raw = total / 23
      return `La cuota sube al múltiplo de ${money(unit)} más cercano para no manejar monedas, y la última cuota es la que ajusta. Ej.: ${money(total)} en 23 cuotas = ${money(Math.round(raw))} → ${money(Math.ceil(raw / unit) * unit)}.`
    }),
    error: (key) => form.fieldError(key) || '',
    saving: isPending,
    save,
  }
}
