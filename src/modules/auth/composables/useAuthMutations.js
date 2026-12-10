import { ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { useRoute, useRouter } from 'vue-router'
import { validateLoginEmail, login as loginRequest, logout as logoutRequest } from '@/modules/auth/repositories'
import { useAuthStore } from '@/modules/auth/store'
import { useApiErrors, useApiSuccess } from '@/composables/api'

export const useValidateLoginEmail = () => {
  const tenants = ref([])
  const isAdmin = ref(false)
  const { handleApiError } = useApiErrors()
  const { mutate, isPending } = useMutation({
    mutationFn: validateLoginEmail,
    onSuccess: (envelope) => {
      tenants.value = envelope?.data?.tenants ?? []
      isAdmin.value = !!envelope?.data?.is_admin
    },
    onError: handleApiError,
  })
  return { validateEmail: mutate, isPending, tenants, isAdmin }
}

const safeRedirect = (value) => (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : null)

export const useLogin = () => {
  const auth = useAuthStore()
  const route = useRoute()
  const router = useRouter()
  const { handleApiError } = useApiErrors()
  const { handleApiSuccess } = useApiSuccess()
  const { mutate, isPending } = useMutation({
    mutationFn: loginRequest,
    onSuccess: (envelope) => {
      auth.applySession(envelope.data)
      handleApiSuccess(envelope)
      router.push(safeRedirect(route.query.redirect) ?? { name: 'dashboard' })
    },
    onError: handleApiError,
  })
  return { login: mutate, isPending }
}

export const useLogout = () => {
  const auth = useAuthStore()
  const router = useRouter()
  const { mutate, isPending } = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => {
      auth.logout()
      router.push({ name: 'login' })
    },
  })
  return { logout: mutate, isPending }
}
