import { computed } from 'vue'
import { useQueries } from '@tanstack/vue-query'
import { settingKeys } from '@/modules/settings/cache'
import { getHolidays } from '@/modules/settings/repositories'
import { setHolidays } from '@/lib/loan'

/**
 * Festivos oficiales de este año y el siguiente. Al llegar quedan registrados en el cálculo de cuotas;
 * mientras tanto (o sin señal) ese cálculo usa los festivos calculados en el celular.
 */
export const useGetHolidays = () => {
  const year = new Date().getFullYear()
  const results = useQueries({
    queries: [year, year + 1].map((value) => ({
      queryKey: settingKeys.holidays(value),
      queryFn: async () => {
        const list = await getHolidays(value)
        setHolidays(value, list)
        return list
      },
      staleTime: 24 * 60 * 60 * 1000,
    })),
  })
  return { holidays: computed(() => results.value.flatMap((result) => result.data ?? [])) }
}
