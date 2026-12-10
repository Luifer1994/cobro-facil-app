import { computed, ref } from 'vue'
import { useValidateLoginEmail, useLogin } from '@/modules/auth/composables/useAuthMutations'
import { loginEmailSchema, loginPasswordSchema } from '@/modules/auth/validations'
import { useZodForm } from '@/lib/validation'

const COPY = {
  email: { title: 'Inicia sesión', subtitle: 'Escribe tu correo y te mostramos a dónde puedes entrar.' },
  tenant: { title: 'Elige un negocio', subtitle: 'Tu correo tiene acceso a más de un negocio.' },
  password: { title: 'Escribe tu contraseña', subtitle: '' },
}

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
  const emailError = computed(() => emailForm.fieldError('email') || '')
  const passwordError = computed(() => passwordForm.fieldError('password') || '')

  const tenantOptions = computed(() => tenants.value.map((tenant) => ({
    id: tenant.id,
    name: tenant.name,
    description: tenant.slug,
  })))
  const destination = computed(() => {
    const tenant = tenants.value.find((item) => item.id === selectedTenantId.value)
    return tenant?.name ?? 'Panel central'
  })
  const title = computed(() => COPY[step.value].title)
  const subtitle = computed(() => COPY[step.value].subtitle)
  const canGoBack = computed(() => step.value !== 'email')

  const continueEmail = () => {
    emailForm.submit((values) => {
      validateEmail(values.email, {
        onSuccess: () => {
          if (tenants.value.length > 1) step.value = 'tenant'
          else {
            selectedTenantId.value = tenants.value[0]?.id ?? null
            step.value = 'password'
          }
        },
      })
    })
  }

  const chooseTenant = (id) => {
    selectedTenantId.value = id
    step.value = 'password'
  }

  const submitPassword = () => {
    passwordForm.submit((values) => {
      login({
        email: emailForm.values.value.email,
        password: values.password,
        tenant_id: selectedTenantId.value,
      })
    })
  }

  const submit = () => {
    if (step.value === 'email') continueEmail()
    else if (step.value === 'password') submitPassword()
  }

  const back = () => {
    passwordForm.reset()
    step.value = step.value === 'password' && tenants.value.length > 1 ? 'tenant' : 'email'
  }

  return {
    step,
    title,
    subtitle,
    email,
    password,
    emailError,
    passwordError,
    tenantOptions,
    destination,
    isAdmin,
    lookingUp,
    isPending,
    canGoBack,
    chooseTenant,
    submit,
    back,
  }
}
