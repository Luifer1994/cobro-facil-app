import { computed, ref } from 'vue'
import { useValidateLoginEmail, useLogin } from '@/modules/auth/composables/useAuthMutations'
import { loginEmailSchema, loginPasswordSchema } from '@/modules/auth/validations'
import { useZodForm } from '@/lib/validation'

const COPY = {
  email: { eyebrow: 'Bienvenido', title: 'Entra a tu negocio', subtitle: 'Escribe tu correo y te mostramos a dónde puedes entrar.' },
  tenant: { eyebrow: 'Paso 2 de 3', title: '¿Dónde vas a trabajar hoy?', subtitle: 'Tu correo tiene acceso a más de un negocio.' },
  password: { eyebrow: 'Último paso', title: 'Escribe tu contraseña', subtitle: '' },
}

// No hay registro público: quien no tiene acceso le escribe al dueño de la plataforma.
const ACCESS_REQUEST = {
  phone: import.meta.env.VITE_SUPPORT_WHATSAPP || '3117952897',
  message: 'Hola, quiero registrar mi negocio en Cobro Fácil.',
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

  const tenantOptions = computed(() => [
    ...tenants.value.map((tenant) => ({ id: tenant.id, title: tenant.name, subtitle: `Negocio · ${tenant.slug}`, icon: 'icon-[solar--shop-2-linear]' })),
    ...(isAdmin.value ? [{ id: null, title: 'Panel central', subtitle: 'Administra la plataforma', icon: 'icon-[solar--settings-linear]' }] : []),
  ])
  const destination = computed(() => tenants.value.find((item) => item.id === selectedTenantId.value)?.name ?? 'Panel central')
  const copy = computed(() => COPY[step.value])
  const canGoBack = computed(() => step.value !== 'email')

  const continueEmail = () => {
    emailForm.submit((values) => {
      validateEmail(values.email, {
        onSuccess: () => {
          if (tenantOptions.value.length > 1) step.value = 'tenant'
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
      login({ email: emailForm.values.value.email, password: values.password, tenant_id: selectedTenantId.value })
    })
  }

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
    copy,
    email,
    password,
    emailError,
    passwordError,
    tenantOptions,
    destination,
    lookingUp,
    isPending,
    canGoBack,
    chooseTenant,
    submit,
    back,
    accessRequest: ACCESS_REQUEST,
  }
}
