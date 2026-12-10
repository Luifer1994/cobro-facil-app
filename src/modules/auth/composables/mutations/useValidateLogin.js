import { ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { validateLogin } from '@/modules/auth/repositories'
import { useApiErrors } from '@/composables/api'

/** Primer paso del login: a qué negocios entra ese celular o correo y si además es del equipo de la plataforma. */
export const useValidateLogin = () => {
  const tenants = ref([])
  const isAdmin = ref(false)
  const { handleApiError } = useApiErrors()

  const { mutate, isPending } = useMutation({
    mutationFn: validateLogin,
    onSuccess: (envelope) => {
      tenants.value = envelope?.data?.tenants ?? []
      isAdmin.value = !!envelope?.data?.is_admin
    },
    onError: handleApiError,
  })

  return { validateLogin: mutate, isPending, tenants, isAdmin }
}
