import { ref } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useRouter } from 'vue-router'
import { useApiErrors, useApiSuccess } from '@/composables/api'

/**
 * Crear o editar. Limpia los errores al empezar, deja en `errors` los del API por campo (422),
 * muestra el mensaje, invalida la caché del módulo (`invalidate`, p. ej. `userKeys.all`) y
 * vuelve a `redirectTo` si se indica (una ruta, o `(variables, data) => ruta` si depende de lo guardado;
 * `data` es lo que devolvió el API, p. ej. el id recién creado). `onSaved(data, variables)` para quedarse en la
 * pantalla y usar lo guardado (un modal que registra y devuelve el registro).
 */
export const useSaveMutation = ({ mutationFn, invalidate, redirectTo, onSaved }) => {
  const errors = ref({})
  const queryClient = useQueryClient()
  const router = useRouter()
  const { handleApiError } = useApiErrors(errors)
  const { handleApiSuccess } = useApiSuccess()

  const { mutate, isPending } = useMutation({
    mutationFn,
    onMutate: () => { errors.value = {} },
    onSuccess: (envelope, variables) => {
      handleApiSuccess(envelope)
      if (invalidate) queryClient.invalidateQueries({ queryKey: invalidate })
      onSaved?.(envelope?.data, variables)
      if (redirectTo) router.push(typeof redirectTo === 'function' ? redirectTo(variables, envelope?.data) : redirectTo)
    },
    onError: handleApiError,
  })

  return { mutate, isPending, errors }
}
