import { ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { validateLoginEmail } from '@/modules/auth/repositories'
import { useApiErrors } from '@/composables/api'

/** Primer paso del login: a qué negocios entra ese correo y si además es dueño de la plataforma. */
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
