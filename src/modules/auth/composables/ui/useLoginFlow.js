import { computed, ref } from 'vue'
import { useLogin, useValidateLoginEmail } from '@/modules/auth/composables/mutations'
import { loginEmailSchema, loginPasswordSchema } from '@/modules/auth/validations'
import { ACCESS_REQUEST, CENTRAL_OPTION, LOGIN_COPY } from '@/modules/auth/constants'
import { useZodForm } from '@/lib/validation'

/**
 * Login en pasos: correo → negocio (solo si tiene más de uno, o si además es dueño de la
 * plataforma) → contraseña. Cada paso valida con su esquema Zod.
 */
export const useLoginFlow = () => {
  const step = ref('email')
  const selectedTenantId = ref(null)
  const { validateEmail, isPending: lookingUp, tenants, isAdmin } = useValidateLoginEmail()
  const { login, isPending } = useLogin()
  const emailForm = useZodForm(loginEmailSchema, () => ({ email: '' }))
  const passwordForm = useZodForm(loginPasswordSchema, () => ({ password: '' }))

  const email = computed({
    get: () => emailForm.values.value.email,
    set: (value) => { emailForm.values.value.email = value },
  })
  const password = computed({
    get: () => passwordForm.values.value.password,
    set: (value) => { passwordForm.values.value.password = value },
  })

  const tenantOptions = computed(() => [
    ...tenants.value.map((tenant) => ({ id: tenant.id, title: tenant.name, subtitle: `Negocio · ${tenant.slug}`, icon: 'icon-[solar--shop-2-linear]' })),
    ...(isAdmin.value ? [CENTRAL_OPTION] : []),
  ])

  const continueEmail = () => emailForm.submit((values) => {
    validateEmail(values.email, {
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
    login({ email: emailForm.values.value.email, password: values.password, tenant_id: selectedTenantId.value })
  })

  const submit = () => {
    if (step.value === 'email') continueEmail()
    else if (step.value === 'password') submitPassword()
  }

  const back = () => {
    passwordForm.reset()
    step.value = step.value === 'password' && tenantOptions.value.length > 1 ? 'tenant' : 'email'
  }

  return {
    step,
    copy: computed(() => LOGIN_COPY[step.value]),
    email,
    password,
    emailError: computed(() => emailForm.fieldError('email') || ''),
    passwordError: computed(() => passwordForm.fieldError('password') || ''),
    tenantOptions,
    destination: computed(() => tenants.value.find((item) => item.id === selectedTenantId.value)?.name ?? CENTRAL_OPTION.title),
    lookingUp,
    isPending,
    canGoBack: computed(() => step.value !== 'email'),
    chooseTenant,
    submit,
    back,
    accessRequest: ACCESS_REQUEST,
  }
}
