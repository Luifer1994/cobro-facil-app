import { useQuery } from '@tanstack/vue-query'
import { settingKeys } from '@/modules/settings/cache'
import { getSettings } from '@/modules/settings/repositories'

/** Reglas del negocio (interés, días de cobro, atrasos y control). Las usan el formulario y luego el cálculo de cuotas. */
export const useGetSettings = () => {
  const { data, isLoading } = useQuery({ queryKey: settingKeys.current(), queryFn: getSettings, staleTime: 5 * 60 * 1000 })
  return { settings: data, isLoading }
}
