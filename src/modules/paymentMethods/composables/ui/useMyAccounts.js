import { computed } from 'vue'
import { useGetOwnAccounts } from '@/modules/paymentMethods/composables/queries'
import { useOwnAccountForm } from '@/modules/paymentMethods/composables/forms'
import { isOnline } from '@/sync/network'

/**
 * Mis cuentas: las cuentas personales de quien usa el celular (su Nequi, su banco), donde le consignan, donde el
 * cliente le puede pagar (con su QR) y desde donde presta o paga. Su saldo hace parte de su caja. Se ven sin señal;
 * agregar o cambiar necesita señal.
 */
export const useMyAccounts = () => {
  const { data, isLoading } = useGetOwnAccounts()
  const form = useOwnAccountForm()

  return {
    loading: computed(() => isLoading.value && data.value === undefined),
    accounts: computed(() => (data.value ?? []).map((method) => ({
      ...method,
      detail: [method.account_number, method.account_holder].filter(Boolean).join(' · ') || 'Sin número',
      status: method.is_active ? { label: 'Activa', tone: 'success' } : { label: 'Inactiva', tone: 'neutral' },
    }))),
    canEdit: computed(() => isOnline.value),
    ...form,
  }
}
