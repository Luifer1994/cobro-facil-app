import { computed } from 'vue'
import { useQueries } from '@tanstack/vue-query'
import { useLocalQuery } from '@/sync/composables'
import { isOnline } from '@/sync/network'
import { settingKeys } from '@/modules/settings/cache'
import { getHolidays } from '@/modules/settings/repositories'
import { country } from '@/lib/country'
import { setHolidays } from '@/lib/loan'

/**
 * Festivos oficiales de este año y el siguiente. Primero los que bajó la sincronización al celular (sirven sin señal);
 * con señal los pide también al API. Al llegar quedan registrados en el cálculo de cuotas; sin ninguno, en Colombia
 * se usan los calculados en el celular.
 */
export const useGetHolidays = () => {
  const year = new Date().getFullYear()
  const local = useLocalQuery(async (db) => {
    const rows = await db.holidays.toArray()
    for (const value of [year, year + 1]) {
      const list = rows.filter((row) => String(row.date).startsWith(String(value)))
      if (list.length) setHolidays(value, list)
    }
    return rows
  })
  const results = useQueries({
    queries: computed(() => [year, year + 1].map((value) => ({
      queryKey: settingKeys.holidays(value, country().code),
      queryFn: async () => {
        const list = await getHolidays(value)
        setHolidays(value, list)
        return list
      },
      staleTime: 24 * 60 * 60 * 1000,
      enabled: isOnline,
    }))),
  })
  return {
    holidays: computed(() => {
      const remote = results.value.flatMap((result) => result.data ?? [])
      if (remote.length) return remote
      // Sin señal: los guardados en el celular; si no hay ninguno, [] deja calcular con los festivos del celular.
      return local.data.value ?? (isOnline.value ? null : [])
    }),
  }
}
