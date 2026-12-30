import { computed, ref } from 'vue'
import { useLogin, useValidateLogin } from '@/modules/auth/composables/mutations'
import { loginIdentifierSchema, loginPasswordSchema } from '@/modules/auth/validations'
import { ACCESS_REQUEST, CENTRAL_OPTION, LOGIN_COPY } from '@/modules/auth/constants'
import { useZodForm } from '@/lib/validation'
import { countryOf, isPhone } from '@/lib/country'
import { normalizePhone, phoneInternational } from '@/lib/format'

/**
 * Login en pasos: celular o correo → negocio (solo si tiene más de uno, o si además es del equipo
 * de la plataforma) → contraseña. Cada paso valida con su esquema Zod.
 */
export const useLoginFlow = () => {
  const step = ref('login')
  const selectedTenantId = ref(null)
  const { validateLogin, isPending: lookingUp, tenants, isAdmin } = useValidateLogin()
  const { login, isPending } = useLogin()
  const loginForm = useZodForm(loginIdentifierSchema, () => ({ login: '' }))
  const passwordForm = useZodForm(loginPasswordSchema, () => ({ password: '' }))

  const identifier = computed({
    get: () => loginForm.values.value.login,
    set: (value) => { loginForm.values.value.login = value },
  })
  const password = computed({
    get: () => passwordForm.values.value.password,
    set: (value) => { passwordForm.values.value.password = value },
  })

  const tenantOptions = computed(() => [
    ...tenants.value.map((tenant) => ({ id: tenant.id, title: tenant.name, subtitle: `Negocio · ${tenant.slug}`, icon: 'icon-[solar--shop-2-linear]' })),
    ...(isAdmin.value ? [CENTRAL_OPTION] : []),
  ])

  const continueLogin = () => loginForm.submit((values) => {
    validateLogin(values.login, {
      onSuccess: () => {
        if (tenantOptions.value.length > 1) {
          step.value = 'tenant'
          return
        }
        selectedTenantId.value = tenants.value[0]?.id ?? null
        step.value = 'password'
      },
    })
  })

  const chooseTenant = (id) => {
    selectedTenantId.value = id
    step.value = 'password'
  }

  const submitPassword = () => passwordForm.submit((values) => {
    login({ login: loginForm.values.value.login, password: values.password, tenant_id: selectedTenantId.value, supports_countries: true })
  })

  const submit = () => {
    if (step.value === 'login') continueLogin()
    else if (step.value === 'password') submitPassword()
  }

  const back = () => {
    passwordForm.reset()
    step.value = step.value === 'password' && tenantOptions.value.length > 1 ? 'tenant' : 'login'
  }

  const identifierLabel = computed(() => {
    const value = identifier.value.trim()
    if (value.includes('@')) return value
    const place = countryOf(tenants.value.find((item) => item.id === selectedTenantId.value)?.country)
    const number = normalizePhone(value, place)
    return isPhone(number, place) ? phoneInternational(number, place) : value
  })

  return {
    step,
    copy: computed(() => LOGIN_COPY[step.value]),
    identifier,
    identifierLabel,
    password,
    identifierError: computed(() => loginForm.fieldError('login') || ''),
    passwordError: computed(() => passwordForm.fieldError('password') || ''),
    tenantOptions,
    destination: computed(() => tenants.value.find((item) => item.id === selectedTenantId.value)?.name ?? CENTRAL_OPTION.title),
    lookingUp,
    isPending,
    canGoBack: computed(() => step.value !== 'login'),
    chooseTenant,
    submit,
    back,
    accessRequest: ACCESS_REQUEST,
  }
}
