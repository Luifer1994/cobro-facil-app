import { useSaveMutation } from '@/composables/query'
import { settingKeys } from '@/modules/settings/cache'
import { updateSettings } from '@/modules/settings/repositories'

/** Guarda las reglas y se queda en la pantalla. */
export const useUpdateSettings = () => {
  const { mutate, isPending, errors } = useSaveMutation({
    mutationFn: updateSettings,
    invalidate: settingKeys.all,
  })
  return { update: mutate, isPending, errors }
}
